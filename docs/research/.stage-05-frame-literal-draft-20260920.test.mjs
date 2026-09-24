// Pure isolated draft evidence. Private fixture injection below is test-only;
// it does NOT implement or authenticate B0's public construction/raw path.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-frame-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
const injected = `
export const fixture = {
  claim(bridge) {
    const record = frameBridgesV12.get(bridge);
    if (!record || record.route !== null) throw new Error('fixture route unavailable');
    const route = Object.freeze({});
    record.route = route; frameRouteBridgesV12.set(route, record); return route;
  },
  bind: bindFrameSessionV12,
  state(invocation) { return frameInvocationsV12.get(invocation)?.stage; },
  writer(invocation) { return frameInvocationsV12.get(invocation)?.writer; },
  assigned(bridge) { return frameBridgesV12.get(bridge)?.binding?.invocation; },
};`;
const javascript = ts.transpileModule(source, { compilerOptions: {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
} }).outputText;
const api = await import('data:text/javascript;base64,' + Buffer.from(javascript + injected).toString('base64'));
const createPair = api.createRegistryAdminPolicyUnknownCommitFramePairV12;
const createBridge = api.createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12;
const createLife = api.createRegistryJointDatabaseSessionLifetimePairV12;
const fx = api.fixture;
const commands = [
  ['writeExactCurrentCompletion', 'recordExactCurrentCompletionInConfiguredFrame'],
  ['writeCleanAbsence', 'recordCleanAbsenceInConfiguredFrame'],
  ['writeForeignCollision', 'recordForeignCollisionInConfiguredFrame'],
  ['writeCorruptStoredState', 'recordCorruptStoredStateInConfiguredFrame'],
];
function setup({ claim = true, issue = true, bind = true, failReservation = false, targetAction } = {}) {
  const calls = []; let reservations = 0;
  const target = Object.freeze(Object.fromEntries(commands.map(([, method]) => [method, function () {
    assert.equal(this, target); calls.push(method); targetAction?.();
  }])));
  const reservationError = Object.freeze({ reservationError: true });
  const targetAcceptor = Object.freeze({ acceptUnknownCommitFrameTarget(value) {
    assert.equal(this, targetAcceptor); assert.equal(value, target); reservations++;
    if (failReservation) throw reservationError;
  } });
  const pair = createPair({ targetAcceptor }), bridge = createBridge(pair.acceptor);
  const route = claim ? fx.claim(bridge) : undefined;
  const lifetime = createLife();
  const invocation = issue ? pair.issuer.issueUnknownCommitInvocation(target) : undefined;
  if (bind && invocation) fx.bind(route, invocation, lifetime.lifetime, lifetime.acceptor);
  return { pair, bridge, route, lifetime, invocation, target, calls, reservationError,
    reservations: () => reservations };
}
const accept = s => s.pair.acceptor.acceptUnknownCommitFrameWriter(s.invocation);
const retire = s => s.pair.issuer.retireUnknownCommitInvocation(s.invocation);

test('isolated source typechecks without placeholder or ambient implementation', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
});

test('accepted exported declarations and contiguous frame/bridge anchors are exact', () => {
  const read = name => readFileSync('docs/research/' + name, 'utf8');
  const block = (s, anchor) => s.slice(s.indexOf(anchor)).match(/```ts\n([\s\S]*?)\n```/)[1];
  const framePacket = read('final-v12-t1-r-configured-frame-seam-confirmation-packet.md');
  const expected = block(framePacket, '## 3. C01-C03:') + '\n' +
    block(read('final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md'), '## 5. B:')
      .replace(/export function createRegistryAdminPolicyUnknownCommitClassifierTemporalCarrierV12[\s\S]*$/, '') + '\n' +
    block(framePacket, '## 4. C04-C06:') + '\n' +
    block(read('final-v12-r-invocation-joint-session-fence-topology-confirmation-packet.md'), '## 3. Exact');
  const parse = text => ts.createSourceFile('unit.ts', text, ts.ScriptTarget.Latest, true);
  const printer = ts.createPrinter({ removeComments: true });
  const declarations = file => file.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)).map(n =>
    printer.printNode(ts.EmitHint.Unspecified, ts.isFunctionDeclaration(n) ?
      ts.factory.updateFunctionDeclaration(n, n.modifiers, n.asteriskToken, n.name, n.typeParameters, n.parameters, n.type, undefined) : n, file));
  const actual = parse(source);
  assert.deepEqual(declarations(actual), declarations(parse(expected)));
  assert.equal(actual.statements.filter(ts.isImportDeclaration).length, 0);
  assert.equal(actual.statements.filter(ts.isExportDeclaration).length, 0);
  for (const node of actual.statements.filter(ts.isFunctionDeclaration)) assert.ok(node.body);
  const frameIndex = actual.statements.findIndex(n => n.name?.text === 'createRegistryAdminPolicyUnknownCommitFramePairV12');
  assert.match(actual.statements[frameIndex + 1].getText(actual), /^const registryAdminPolicyUnknownCommitJointSessionBridgeBrandV12/);
  assert.equal(actual.statements[frameIndex + 2].name.text, 'RegistryAdminPolicyUnknownCommitJointSessionBridgeV12');
  assert.equal(actual.statements[frameIndex + 3].name.text, 'createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12');
  for (const [name, keys] of [['FrameInvocationRecordV12', ['target', 'stage', 'writer']],
    ['JointSessionLifetimeRecordV12', ['state']]]) {
    const node = actual.statements.find(n => n.name?.text === name);
    assert.deepEqual(node.members.map(m => m.name.getText(actual)), keys);
  }
  assert.ok(source.startsWith(read('.stage-05-f04-literal-draft-20260920.ts')));
});

test('bridge is frozen/methodless and one per exact genuine frame acceptor', () => {
  const s = setup();
  assert.ok(Object.isFrozen(s.bridge)); assert.deepEqual(Object.keys(s.bridge), []);
  assert.equal(Object.getOwnPropertySymbols(s.bridge).length, 1);
  assert.throws(() => createBridge(s.pair.acceptor), /already has/);
  for (const value of [{}, { ...s.pair.acceptor }, new Proxy(s.pair.acceptor, {}), null, undefined]) {
    assert.throws(() => createBridge(value), /not genuine/);
  }
});

test('missing bridge or unclaimed route rejects before target reservation', () => {
  let calls = 0;
  const targetAcceptor = { acceptUnknownCommitFrameTarget() { calls++; } };
  const pair = createPair({ targetAcceptor });
  assert.throws(() => pair.issuer.issueUnknownCommitInvocation({}), /not ready/);
  createBridge(pair.acceptor);
  assert.throws(() => pair.issuer.issueUnknownCommitInvocation({}), /not ready/);
  assert.equal(calls, 0);
});

test('reservation failure preserves exact error and installs no invocation assignment', () => {
  const s = setup({ issue: false, failReservation: true });
  assert.throws(() => s.pair.issuer.issueUnknownCommitInvocation(s.target), error => error === s.reservationError);
  assert.equal(fx.assigned(s.bridge), undefined); assert.equal(s.reservations(), 1);
});

test('second issue rejects before reservation, even after retirement', () => {
  const s = setup();
  assert.throws(() => s.pair.issuer.issueUnknownCommitInvocation(s.target), /not ready/);
  retire(s);
  assert.throws(() => s.pair.issuer.issueUnknownCommitInvocation(s.target), /not ready/);
  assert.equal(s.reservations(), 1);
});

test('assigned but unbound invocation cannot mint writer and can retire', () => {
  const s = setup({ bind: false });
  assert.throws(() => accept(s), /no active bound/);
  assert.equal(fx.writer(s.invocation), null); retire(s);
  assert.throws(() => fx.bind(s.route, s.invocation, s.lifetime.lifetime, s.lifetime.acceptor), /not available/);
  assert.equal(fx.state(s.invocation), 'RETIRED'); assert.deepEqual(s.calls, []);
});

test('private binding rejects wrong route, invocation, half pair, proxies and invalid lifetime before mutation', () => {
  const s = setup({ bind: false }), other = setup({ bind: false });
  const variants = [
    [other.route, s.invocation, s.lifetime.lifetime, s.lifetime.acceptor],
    [s.route, other.invocation, s.lifetime.lifetime, s.lifetime.acceptor],
    [s.route, s.invocation, s.lifetime.lifetime, other.lifetime.acceptor],
    [new Proxy(s.route, {}), s.invocation, s.lifetime.lifetime, s.lifetime.acceptor],
    [s.route, new Proxy(s.invocation, {}), s.lifetime.lifetime, s.lifetime.acceptor],
    [s.route, s.invocation, new Proxy(s.lifetime.lifetime, {}), s.lifetime.acceptor],
  ];
  for (const args of variants) assert.throws(() => fx.bind(...args));
  other.lifetime.invalidator.invalidateJointSession();
  assert.throws(() => fx.bind(s.route, s.invocation, other.lifetime.lifetime, other.lifetime.acceptor), /not available/);
  assert.throws(() => accept(s), /no active bound/);
  fx.bind(s.route, s.invocation, s.lifetime.lifetime, s.lifetime.acceptor);
  assert.ok(accept(s)); assert.deepEqual(s.calls, []);
});

test('one F04 session cannot bind two invocations; failed cross-bind consumes neither fresh invocation nor fresh session', () => {
  const s = setup(), other = setup({ bind: false });
  assert.throws(() => fx.bind(other.route, other.invocation, s.lifetime.lifetime, s.lifetime.acceptor), /not available/);
  fx.bind(other.route, other.invocation, other.lifetime.lifetime, other.lifetime.acceptor);
  assert.ok(accept(other)); assert.ok(accept(s));
  assert.throws(() => fx.bind(s.route, s.invocation, other.lifetime.lifetime, other.lifetime.acceptor), /not available/);
});

test('F04 invalidation before accept fences writer mint but permits first retirement', () => {
  const s = setup(); s.lifetime.invalidator.invalidateJointSession();
  assert.throws(() => accept(s), /no active bound/); assert.equal(fx.writer(s.invocation), null);
  retire(s); assert.equal(fx.state(s.invocation), 'RETIRED'); assert.deepEqual(s.calls, []);
});

test('F04 invalidation after accept fences every target command; another session remains usable', () => {
  const s = setup(), other = setup(), writer = accept(s);
  s.lifetime.invalidator.invalidateJointSession();
  for (const [method] of commands) assert.throws(() => writer[method](), /no active bound/);
  assert.equal(fx.state(s.invocation), 'WRITER_ACCEPTED'); assert.deepEqual(s.calls, []);
  accept(other).writeExactCurrentCompletion(); assert.equal(other.calls.length, 1); retire(s);
});

for (const [method, targetMethod] of commands) test(method + ' dispatches only its exact target command once', () => {
  const s = setup(), writer = accept(s);
  assert.ok(Object.isFrozen(writer)); assert.deepEqual(Reflect.ownKeys(writer), commands.map(x => x[0]));
  assert.equal(writer[method](), undefined); assert.deepEqual(s.calls, [targetMethod]);
  assert.equal(fx.state(s.invocation), 'COMMAND_RECORDED');
  for (const [later] of commands) assert.throws(() => writer[later](), /not available/);
  assert.throws(() => accept(s), /not issued/); retire(s);
  assert.throws(() => writer[method](), /not available/); assert.equal(s.calls.length, 1);
});

test('target throw preserves exact identity, COMMAND_FAILED forbids retry and remains retirable', () => {
  const error = Object.freeze({ targetError: true });
  const s = setup({ targetAction() { throw error; } }), writer = accept(s);
  assert.throws(() => writer.writeCleanAbsence(), e => e === error);
  assert.equal(fx.state(s.invocation), 'COMMAND_FAILED');
  for (const [method] of commands) assert.throws(() => writer[method](), /not available/);
  assert.equal(s.calls.length, 1); retire(s); assert.equal(fx.state(s.invocation), 'RETIRED');
});

test('nested command rejects in COMMANDING before a second target dispatch', () => {
  let writer;
  const s = setup({ targetAction() {
    assert.equal(fx.state(s.invocation), 'COMMANDING');
    assert.throws(() => writer.writeForeignCollision(), /not available/);
  } });
  writer = accept(s); writer.writeExactCurrentCompletion();
  assert.equal(s.calls.length, 1); assert.equal(fx.state(s.invocation), 'COMMAND_RECORDED');
});

test('fake/copy/proxy/detached/cross writer receivers cannot dispatch or change either invocation', () => {
  const s = setup(), other = setup(), writer = accept(s), otherWriter = accept(other);
  let traps = 0;
  const proxy = new Proxy(writer, { get() { traps++; throw new Error('trap'); } });
  for (const receiver of [{}, { ...writer }, proxy, otherWriter, undefined, null]) {
    for (const [method] of commands) assert.throws(() => Reflect.apply(writer[method], receiver, []), /not genuine/);
  }
  assert.equal(traps, 0); assert.deepEqual(s.calls, []); assert.deepEqual(other.calls, []);
  writer.writeExactCurrentCompletion(); otherWriter.writeCleanAbsence();
});

test('issuer/acceptor misuse and foreign invocation fail without consuming genuine invocation', () => {
  const s = setup(), other = setup();
  for (const receiver of [{}, { ...s.pair.issuer }, new Proxy(s.pair.issuer, {}), other.pair.issuer, undefined]) {
    assert.throws(() => Reflect.apply(s.pair.issuer.retireUnknownCommitInvocation, receiver, [s.invocation]));
    assert.throws(() => Reflect.apply(s.pair.issuer.issueUnknownCommitInvocation, receiver, [s.target]));
  }
  for (const receiver of [{}, { ...s.pair.acceptor }, new Proxy(s.pair.acceptor, {}), other.pair.acceptor, undefined]) {
    assert.throws(() => Reflect.apply(s.pair.acceptor.acceptUnknownCommitFrameWriter, receiver, [s.invocation]));
  }
  for (const invocation of [other.invocation, { ...s.invocation }, new Proxy(s.invocation, {}), undefined]) {
    assert.throws(() => s.pair.acceptor.acceptUnknownCommitFrameWriter(invocation));
    assert.throws(() => s.pair.issuer.retireUnknownCommitInvocation(invocation));
  }
  assert.ok(accept(s)); assert.ok(accept(other)); assert.equal(s.reservations(), 1);
});

test('retiring an accepted unused writer is irreversible and invalidation does not revive it', () => {
  const s = setup(), writer = accept(s); retire(s);
  for (const [method] of commands) assert.throws(() => writer[method](), /not available/);
  s.lifetime.invalidator.invalidateJointSession();
  assert.throws(() => retire(s), /already retired/); assert.throws(() => accept(s), /not issued/);
  assert.equal(fx.state(s.invocation), 'RETIRED'); assert.deepEqual(s.calls, []);
});

test('even a test-only reentrant target cannot undo retirement from COMMANDING', () => {
  // Genuine configured targets must be callback-free. This hostile fixture
  // additionally attacks the R terminal-state invariant; not configured proof.
  for (const throws of [false, true]) {
    const error = Object.freeze({ afterRetire: true });
    const s = setup({ targetAction() { retire(s); if (throws) throw error; } });
    const writer = accept(s);
    if (throws) assert.throws(() => writer.writeCleanAbsence(), e => e === error);
    else writer.writeCleanAbsence();
    assert.equal(fx.state(s.invocation), 'RETIRED');
    assert.throws(() => retire(s), /already retired/);
    for (const [method] of commands) assert.throws(() => writer[method](), /not available/);
    assert.equal(s.calls.length, 1);
  }
});

test('test-only fault immediately after RETIRED cannot revive accept, write, issue or bind', async () => {
  // Instrument emitted draft in memory, not a production callback or hook.
  assert.equal(javascript.split('record.stage = "RETIRED";').length, 2);
  const altered = javascript.replace('record.stage = "RETIRED";',
    'record.stage = "RETIRED"; throw retirementFault;');
  const module = await import('data:text/javascript;base64,' + Buffer.from(
    'export const retirementFault = Object.freeze({ injected: true });\n' + altered + injected).toString('base64'));
  let dispatches = 0;
  const target = Object.fromEntries(commands.map(([, key]) => [key, () => { dispatches++; }]));
  const pair = module.createRegistryAdminPolicyUnknownCommitFramePairV12({
    targetAcceptor: { acceptUnknownCommitFrameTarget() {} },
  });
  const bridge = module.createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12(pair.acceptor);
  const route = module.fixture.claim(bridge);
  const invocation = pair.issuer.issueUnknownCommitInvocation(target);
  const life = module.createRegistryJointDatabaseSessionLifetimePairV12();
  module.fixture.bind(route, invocation, life.lifetime, life.acceptor);
  const writer = pair.acceptor.acceptUnknownCommitFrameWriter(invocation);
  assert.throws(() => pair.issuer.retireUnknownCommitInvocation(invocation), e => e === module.retirementFault);
  assert.equal(module.fixture.state(invocation), 'RETIRED');
  assert.throws(() => pair.acceptor.acceptUnknownCommitFrameWriter(invocation), /not issued/);
  for (const [method] of commands) assert.throws(() => writer[method](), /not available/);
  assert.throws(() => pair.issuer.issueUnknownCommitInvocation(target), /not ready/);
  assert.throws(() => module.fixture.bind(route, invocation, life.lifetime, life.acceptor), /not available/);
  assert.throws(() => pair.issuer.retireUnknownCommitInvocation(invocation), /already retired/);
  assert.equal(dispatches, 0);
});
