// Isolated declaration/state-machine evidence, not a native or production gate.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts = createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path = 'docs/research/.stage-05-temporal-literal-draft-20260920.ts';
const source = readFileSync(path, 'utf8');
const emitted = ts.transpileModule(source, { compilerOptions: {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
} }).outputText;
const api = await import('data:text/javascript;base64,' + Buffer.from(emitted).toString('base64'));
const create = api.createRegistryAdminPolicyUnknownCommitClassifierTemporalCarrierV12;
const invocation = Object.freeze({}); // Transport-only token; no assertion of R authenticity.
function capture(action) {
  try { action(); return { threw: false }; }
  catch (value) { return { threw: true, value }; }
}
function fixture(body = () => undefined) {
  const carrier = create(); let count = 0;
  const operation = Object.freeze({ classifyUnknownCommitInJointSession(value) {
    assert.equal(this, operation); assert.equal(value, invocation); count++;
    return body();
  } });
  return { carrier, operation, count: () => count,
    complete: () => carrier.completion.completeUnknownCommitClassifier({ classifierOperation: operation }),
    activate: () => carrier.collaborator.assertCompletedForActivation(),
    run: () => carrier.collaborator.classifyUnknownCommit(invocation) };
}

test('actual isolated source and its real imported declaration unit typecheck', () => {
  const program = ts.createProgram([path], { strict: true, noEmit: true, types: [],
    allowImportingTsExtensions: true, target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, lib: ['lib.es2022.d.ts'] });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), []);
});

test('one exact public factory, only explicit relative type imports, no R factory re-export', () => {
  const parse = text => ts.createSourceFile('unit.ts', text, ts.ScriptTarget.Latest, true);
  const ast = parse(source), printer = ts.createPrinter({ removeComments: true });
  const exported = ast.statements.filter(n => n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword));
  assert.equal(exported.length, 1); const fn = exported[0]; assert.ok(fn.body);
  const packet = readFileSync('docs/research/final-v12-physical-source-b3-root-prerequisite-confirmation-packet.md', 'utf8');
  const signature = packet.slice(packet.indexOf('### 4.1')).match(/```ts\n([\s\S]*?)\n```/)[1];
  const normalized = ts.factory.updateFunctionDeclaration(fn, fn.modifiers, fn.asteriskToken, fn.name,
    fn.typeParameters, fn.parameters, fn.type, undefined);
  assert.equal(printer.printNode(ts.EmitHint.Unspecified, normalized, ast),
    printer.printNode(ts.EmitHint.Unspecified, parse(signature).statements[0], parse(signature)));
  const imports = ast.statements.filter(ts.isImportDeclaration);
  assert.equal(imports.length, 1); assert.equal(imports[0].importClause.isTypeOnly, true);
  assert.equal(imports[0].moduleSpecifier.text, './.stage-05-frame-literal-draft-20260920.ts');
  assert.equal(imports[0].importClause.namedBindings.elements.length, 6);
  assert.equal(ast.statements.filter(ts.isExportDeclaration).length, 0);
  assert.doesNotMatch(emitted, /(?:import|export)\s+.*from\s/);
  const upstream = parse(readFileSync('docs/research/.stage-05-frame-literal-draft-20260920.ts', 'utf8'));
  assert.equal(upstream.statements.filter(n => n.name?.text === fn.name.text).length, 0);
});

test('construction returns distinct frozen halves and exposes no state or classifier result', () => {
  const a = create(), b = create();
  assert.deepEqual(Reflect.ownKeys(a), ['collaborator', 'completion']);
  assert.deepEqual(Reflect.ownKeys(a.collaborator), ['assertCompletedForActivation', 'classifyUnknownCommit']);
  assert.deepEqual(Reflect.ownKeys(a.completion), ['completeUnknownCommitClassifier']);
  for (const value of [a, a.collaborator, a.completion]) assert.ok(Object.isFrozen(value));
  assert.notEqual(a.collaborator, a.completion); assert.notEqual(a.collaborator, b.collaborator);
  assert.notEqual(a.completion, b.completion);
});

test('valid completion/activation/run delivers the exact object once with genuine operation receiver', () => {
  const s = fixture(); assert.equal(s.complete(), undefined); assert.equal(s.count(), 0);
  assert.equal(s.activate(), undefined); assert.equal(s.count(), 0);
  assert.equal(s.run(), undefined); assert.equal(s.count(), 1);
  const closed = capture(s.run); assert.ok(closed.threw);
  for (let i = 0; i < 3; i++) assert.equal(capture(s.run).value, closed.value);
  assert.equal(s.count(), 1);
});

test('all 12,288 six-event traces agree with the accepted state table in three operation modes', () => {
  // Four public events^6, independently replayed for void, throw, nonvoid.
  // Model is local to the test; no production state reader or instrumented source.
  for (const mode of ['void', 'throw', 'nonvoid']) {
    for (let code = 0; code < 4096; code++) {
      const opError = Object.freeze({ opError: true });
      const s = fixture(() => { if (mode === 'throw') throw opError; return mode === 'nonvoid' ? 1 : undefined; });
      let state = 'PENDING_COMPLETION', primaryKey, dispatches = 0, events = code;
      const identities = new Map();
      for (let step = 0; step < 6; step++) {
        const event = events % 4; events = Math.floor(events / 4);
        let errorKey;
        if (event < 2) {
          if (state !== 'PENDING_COMPLETION') errorKey = 'completionClosed';
          else if (event === 1) { state = 'FAILED'; errorKey = primaryKey = 'invalidCompletion'; }
          else state = 'COMPLETED';
        } else if (event === 2) {
          if (state === 'FAILED') errorKey = primaryKey;
          else if (state === 'PENDING_COMPLETION') { state = 'FAILED'; errorKey = primaryKey = 'notReady'; }
          else if (state === 'COMPLETED') state = 'ACTIVATED';
          else errorKey = 'activationClosed';
        } else {
          if (state === 'FAILED') errorKey = primaryKey;
          else if (state === 'USED') errorKey = 'operationClosed';
          else if (state !== 'ACTIVATED') { state = 'FAILED'; errorKey = primaryKey = 'notReady'; }
          else {
            dispatches++;
            if (mode === 'void') state = 'USED';
            else { state = 'FAILED'; errorKey = primaryKey = mode; }
          }
        }
        const result = capture(event === 0 ? s.complete : event === 1 ?
          () => s.carrier.completion.completeUnknownCommitClassifier({}) : event === 2 ? s.activate : s.run);
        assert.equal(result.threw, errorKey !== undefined, `${mode}/${code}/${step}`);
        if (errorKey !== undefined) {
          if (identities.has(errorKey)) assert.equal(result.value, identities.get(errorKey));
          else identities.set(errorKey, result.value);
          if (errorKey === 'throw') assert.equal(result.value, opError);
        }
        assert.equal(s.count(), dispatches);
      }
    }
  }
});

test('invalid completion shapes are terminal and do not invoke getters', () => {
  let getters = 0;
  const getterInput = Object.defineProperty({}, 'classifierOperation', { get() { getters++; } });
  const getterOperation = Object.defineProperty({}, 'classifyUnknownCommitInJointSession', { get() { getters++; } });
  for (const input of [undefined, null, 1, () => {}, {}, getterInput,
    { classifierOperation: null }, { classifierOperation: {} },
    { classifierOperation: { classifyUnknownCommitInJointSession: 1 } },
    { classifierOperation: getterOperation }]) {
    const s = fixture(), failure = capture(() => s.carrier.completion.completeUnknownCommitClassifier(input));
    assert.equal(failure.threw, true); assert.ok(failure.value instanceof TypeError);
    assert.equal(capture(s.run).value, failure.value); assert.equal(capture(s.activate).value, failure.value);
    const closed = capture(s.complete); assert.ok(closed.threw); assert.notEqual(closed.value, failure.value);
    assert.equal(capture(s.complete).value, closed.value); assert.equal(s.count(), 0);
  }
  assert.equal(getters, 0);
});

test('throwing descriptor trap freezes its exact error without another property read', () => {
  const error = Object.freeze({ descriptorFailure: true }); let traps = 0;
  const input = new Proxy({}, { getOwnPropertyDescriptor() { traps++; throw error; } });
  const s = fixture(); assert.equal(capture(() => s.carrier.completion.completeUnknownCommitClassifier(input)).value, error);
  assert.equal(capture(s.activate).value, error); assert.equal(capture(s.run).value, error);
  assert.ok(capture(s.complete).threw); assert.equal(traps, 1); assert.equal(s.count(), 0);
});

test('caught completion reentry from descriptor trap cannot replace the captured operation', () => {
  const s = fixture(); let nestedError, otherCalls = 0;
  const other = { classifierOperation: { classifyUnknownCommitInJointSession() { otherCalls++; } } };
  const input = new Proxy({ classifierOperation: s.operation }, { getOwnPropertyDescriptor(target, key) {
    const nested = capture(() => s.carrier.completion.completeUnknownCommitClassifier(other));
    assert.ok(nested.threw); nestedError = nested.value;
    return Reflect.getOwnPropertyDescriptor(target, key);
  } });
  s.carrier.completion.completeUnknownCommitClassifier(input); s.activate(); s.run();
  assert.equal(capture(s.complete).value, nestedError); assert.equal(s.count(), 1); assert.equal(otherCalls, 0);
});

test('early activation inside input inspection is terminal even if the proxy catches it', () => {
  const s = fixture(); let primary;
  const input = new Proxy({ classifierOperation: s.operation }, { getOwnPropertyDescriptor(target, key) {
    primary = capture(s.activate).value; return Reflect.getOwnPropertyDescriptor(target, key);
  } });
  const result = capture(() => s.carrier.completion.completeUnknownCommitClassifier(input));
  assert.ok(result.threw); assert.equal(result.value, primary);
  assert.equal(capture(s.run).value, primary); assert.equal(capture(s.activate).value, primary);
  assert.equal(s.count(), 0);
});

test('early classifier use inside operation inspection cannot be overwritten by successful completion', () => {
  const s = fixture(); let primary;
  const operation = new Proxy(s.operation, { getOwnPropertyDescriptor(target, key) {
    primary = capture(s.run).value; return Reflect.getOwnPropertyDescriptor(target, key);
  } });
  const result = capture(() => s.carrier.completion.completeUnknownCommitClassifier({ classifierOperation: operation }));
  assert.ok(result.threw); assert.equal(result.value, primary); assert.equal(capture(s.run).value, primary);
  assert.equal(s.count(), 0);
});

test('completion captures method and receiver once, not a later replacement or getter', () => {
  const carrier = create(); let original = 0, replacement = 0;
  const operation = { classifyUnknownCommitInJointSession(value) {
    assert.equal(this, operation); assert.equal(value, invocation); original++;
  } };
  carrier.completion.completeUnknownCommitClassifier({ classifierOperation: operation });
  Object.defineProperty(operation, 'classifyUnknownCommitInJointSession', { get() { replacement++; throw new Error('late getter'); } });
  carrier.collaborator.assertCompletedForActivation(); carrier.collaborator.classifyUnknownCommit(invocation);
  assert.equal(original, 1); assert.equal(replacement, 0);
});

test('caught IN_FLIGHT reentry leaves the outer operation live and invokes nothing twice', () => {
  let nested;
  const s = fixture(() => { nested = capture(s.run); assert.ok(nested.threw); assert.equal(capture(s.run).value, nested.value); });
  s.complete(); s.activate(); s.run(); assert.equal(s.count(), 1);
  assert.notEqual(capture(s.run).value, nested.value);
});

test('uncaught IN_FLIGHT reentry becomes the exact frozen terminal primary', () => {
  const s = fixture(() => s.run()); s.complete(); s.activate(); const primary = capture(s.run);
  assert.ok(primary.threw); assert.equal(capture(s.run).value, primary.value);
  assert.equal(capture(s.activate).value, primary.value); assert.equal(s.count(), 1);
});

test('caught late activation leaves IN_FLIGHT live; an escaping rejection is primary', () => {
  for (const caught of [true, false]) {
    let activationError;
    const s = fixture(() => { const result = capture(s.activate); assert.ok(result.threw);
      activationError = result.value; if (!caught) throw result.value;
    });
    s.complete(); s.activate(); const result = capture(s.run);
    assert.equal(result.threw, !caught);
    if (!caught) { assert.equal(result.value, activationError); assert.equal(capture(s.run).value, activationError); }
    else assert.notEqual(capture(s.run).value, activationError);
    assert.equal(s.count(), 1);
  }
});

test('late completion during dispatch cannot replace the operation; escaping rejection is primary', () => {
  for (const caught of [true, false]) {
    let closed;
    const s = fixture(() => { closed = capture(s.complete); if (!caught) throw closed.value; });
    s.complete(); s.activate(); const result = capture(s.run);
    assert.equal(result.threw, !caught); assert.equal(s.count(), 1);
    if (!caught) { assert.equal(result.value, closed.value); assert.equal(capture(s.run).value, closed.value); }
  }
});

test('every non-undefined result, including Promise and hostile thenable, fails without then access', () => {
  let inspected = 0;
  const thenable = Object.defineProperty({}, 'then', { get() { inspected++; throw new Error('then getter'); } });
  for (const value of [null, false, 0, '', {}, [], Promise.resolve(), thenable]) {
    const s = fixture(() => value); s.complete(); s.activate(); const failure = capture(s.run);
    assert.ok(failure.threw); assert.ok(failure.value instanceof TypeError);
    assert.equal(capture(s.run).value, failure.value); assert.equal(capture(s.activate).value, failure.value);
    assert.equal(s.count(), 1);
  }
  assert.equal(inspected, 0);
});

test('throwing undefined/null/primitives/objects preserves exact primary rather than sentinel truthiness', () => {
  for (const error of [undefined, null, false, 0, '', Object.freeze({ opaque: true }), new Error('original')]) {
    const s = fixture(() => { throw error; }); s.complete(); s.activate();
    for (const action of [s.run, s.run, s.activate]) {
      const result = capture(action); assert.equal(result.threw, true); assert.equal(result.value, error);
    }
    assert.equal(s.count(), 1);
  }
});

test('wrong, copied, proxied, detached and cross-factory receivers never consume genuine state', () => {
  const s = fixture(), other = fixture(); let traps = 0;
  for (const receiver of [undefined, null, {}, { ...s.carrier.completion }, other.carrier.completion,
    new Proxy(s.carrier.completion, { get() { traps++; throw new Error('trap'); } })]) {
    assert.ok(capture(() => Reflect.apply(s.carrier.completion.completeUnknownCommitClassifier,
      receiver, [{ classifierOperation: s.operation }])).threw);
  }
  for (const receiver of [undefined, null, {}, { ...s.carrier.collaborator }, other.carrier.collaborator,
    new Proxy(s.carrier.collaborator, { get() { traps++; throw new Error('trap'); } })]) {
    assert.ok(capture(() => Reflect.apply(s.carrier.collaborator.assertCompletedForActivation, receiver, [])).threw);
    assert.ok(capture(() => Reflect.apply(s.carrier.collaborator.classifyUnknownCommit, receiver, [invocation])).threw);
  }
  assert.equal(traps, 0); s.complete(); s.activate(); s.run(); other.complete(); other.activate(); other.run();
  assert.equal(s.count(), 1); assert.equal(other.count(), 1);
});

test('forged receiver after FAILED cannot replace the original primary', () => {
  const error = Object.freeze({ original: true }), s = fixture(() => { throw error; });
  s.complete(); s.activate(); assert.equal(capture(s.run).value, error);
  assert.notEqual(capture(() => Reflect.apply(s.carrier.collaborator.classifyUnknownCommit, {}, [invocation])).value, error);
  assert.equal(capture(s.run).value, error);
});

test('invocation stays opaque to temporal code: no field, proxy trap or class inspection', () => {
  const carrier = create(); let traps = 0, received;
  const opaque = new Proxy({}, { get() { traps++; throw new Error('get'); }, ownKeys() { traps++; throw new Error('keys'); } });
  carrier.completion.completeUnknownCommitClassifier({ classifierOperation: {
    classifyUnknownCommitInJointSession(value) { received = value; },
  } });
  carrier.collaborator.assertCompletedForActivation(); carrier.collaborator.classifyUnknownCommit(opaque);
  assert.equal(received, opaque); assert.equal(traps, 0);
  // Actual R dispatch must reject a nongenuine invocation; temporal transport
  // intentionally cannot claim that separate owner's identity authentication.
});

test('temporal transport composes with actual draft invocation, F04 fence and one retirement', async () => {
  const frameSource = readFileSync('docs/research/.stage-05-frame-literal-draft-20260920.ts', 'utf8');
  const frameJs = ts.transpileModule(frameSource, { compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext,
  } }).outputText;
  const instrumentation = `
    export const fixture = {
      claim(bridge) { const record = frameBridgesV12.get(bridge);
        const route = Object.freeze({}); record.route = route;
        frameRouteBridgesV12.set(route, record); return route; },
      bind: bindFrameSessionV12,
    };`;
  const frame = await import('data:text/javascript;base64,' + Buffer.from(frameJs + instrumentation).toString('base64'));
  for (const mode of ['normal', 'targetThrows', 'beforeCommandThrows', 'invalidateBeforeCommand']) {
    const carrier = create(), primary = Object.freeze({ mode });
    let calls = 0, writer, lifetime;
    const target = Object.freeze({
      recordExactCurrentCompletionInConfiguredFrame() { calls++; if (mode === 'targetThrows') throw primary; },
      recordCleanAbsenceInConfiguredFrame() { throw new Error('wrong command'); },
      recordForeignCollisionInConfiguredFrame() { throw new Error('wrong command'); },
      recordCorruptStoredStateInConfiguredFrame() { throw new Error('wrong command'); },
    });
    const pair = frame.createRegistryAdminPolicyUnknownCommitFramePairV12({
      targetAcceptor: { acceptUnknownCommitFrameTarget(value) { assert.equal(value, target); } },
    });
    const bridge = frame.createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12(pair.acceptor);
    const route = frame.fixture.claim(bridge);
    carrier.completion.completeUnknownCommitClassifier({ classifierOperation: {
      classifyUnknownCommitInJointSession(value) {
        assert.equal(value, genuineInvocation);
        lifetime = frame.createRegistryJointDatabaseSessionLifetimePairV12();
        frame.fixture.bind(route, value, lifetime.lifetime, lifetime.acceptor);
        let invalidated = false;
        try {
          writer = pair.acceptor.acceptUnknownCommitFrameWriter(value);
          if (mode === 'beforeCommandThrows') throw primary;
          if (mode === 'invalidateBeforeCommand') { lifetime.invalidator.invalidateJointSession(); invalidated = true; }
          writer.writeExactCurrentCompletion();
        } finally {
          if (!invalidated) lifetime.invalidator.invalidateJointSession();
        }
      },
    } });
    carrier.collaborator.assertCompletedForActivation();
    const genuineInvocation = pair.issuer.issueUnknownCommitInvocation(target);
    const outcome = capture(() => {
      try { carrier.collaborator.classifyUnknownCommit(genuineInvocation); }
      finally { pair.issuer.retireUnknownCommitInvocation(genuineInvocation); }
    });
    assert.equal(outcome.threw, mode !== 'normal');
    if (mode === 'targetThrows' || mode === 'beforeCommandThrows') assert.equal(outcome.value, primary);
    assert.equal(calls, mode === 'normal' || mode === 'targetThrows' ? 1 : 0);
    assert.throws(() => lifetime.lifetime.assertJointSessionActive(), /invalidated/);
    assert.throws(() => writer.writeExactCurrentCompletion(), /not available/);
    assert.throws(() => pair.acceptor.acceptUnknownCommitFrameWriter(genuineInvocation), /not issued/);
    assert.throws(() => pair.issuer.retireUnknownCommitInvocation(genuineInvocation), /already retired/);
    const later = capture(() => carrier.collaborator.classifyUnknownCommit(genuineInvocation));
    assert.ok(later.threw); if (outcome.threw) assert.equal(later.value, outcome.value);
  }
  // Private route fixture and target methods are not real B0/configured source;
  // no native acquisition, durable class, cleanup precedence or source proof.
});
