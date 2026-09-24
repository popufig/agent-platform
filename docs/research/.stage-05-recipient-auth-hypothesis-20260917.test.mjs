// Isolated hypothesis experiment, not a Stage5 literal postimage or production gate.
// No database, SQL, owner module, external process, or runtime file is used/changed.
// The experiment tests identity relations after trusted construction, NOT the
// production construction/import DAG that must establish those identities.
import assert from 'node:assert/strict';
import test from 'node:test';

const opaque = () => Object.freeze(Object.create(null));

function experiment() {
  // Separate recipient records; these hold authority only, not owner observations.
  // Placement/issuance of the real records remains an atomic F18 choice.
  const pseRecipients = new WeakMap();
  const rRecipients = new WeakMap();
  const observations = new WeakMap();
  const factory = opaque();
  let projectionReads = 0;
  let attackerCallbacks = 0;

  function session(expectedFactory = factory) {
    const operation = opaque();
    const identity = opaque();
    let active = true;
    const lifetime = Object.freeze({ assertActive() {
      if (!active) throw new TypeError('inactive F04 hypothesis');
    } });
    // Test harness can inspect these private objects to inject faults. Neither
    // orchestration view gets these tokens or a reader. No production test hook.
    const pse = opaque();
    const r = opaque();
    const auth = Object.freeze({ identity, operation, lifetime, factory: expectedFactory });
    pseRecipients.set(pse, auth);
    rRecipients.set(r, auth);
    return Object.freeze({
      auth, pse, r,
      provider: Object.freeze({ invalidate() { active = false; } }),
      root: opaque(),
    });
  }

  function seal(session) {
    const evidence = opaque();
    observations.set(evidence, Object.freeze({
      ...session.auth,
      // Abstract distinct minima, deliberately not proposed real field names.
      pseMinimum: 'PSE-only-test-observation',
      rMinimum: 'R-only-test-observation',
    }));
    return evidence;
  }

  function check(record, recipientRecord) {
    if (!record || !recipientRecord ||
        record.factory !== factory || recipientRecord.factory !== factory ||
        record.identity !== recipientRecord.identity ||
        record.operation !== recipientRecord.operation ||
        record.lifetime !== recipientRecord.lifetime) {
      throw new TypeError('evidence/recipient relation rejected');
    }
    record.lifetime.assertActive();
  }

  const reader = Object.freeze({
    readForPse(evidence, recipient) {
      if (this !== reader) throw new TypeError('wrong reader receiver');
      const observation = observations.get(evidence);
      check(observation, pseRecipients.get(recipient));
      projectionReads++;
      return observation.pseMinimum;
    },
    readForR(evidence, recipient) {
      if (this !== reader) throw new TypeError('wrong reader receiver');
      const observation = observations.get(evidence);
      check(observation, rRecipients.get(recipient));
      projectionReads++;
      return observation.rMinimum;
    },
  });

  return Object.freeze({
    session, seal, reader,
    // Explicit white-box attack hooks are research-only, never candidate exports.
    testOnly: Object.freeze({
      counters: () => ({ projectionReads, attackerCallbacks }),
      getTrap() { attackerCallbacks++; throw new Error('attacker getter'); },
      resealWith(evidence, replacement) {
        const forgedRelation = opaque();
        observations.set(forgedRelation, Object.freeze({ ...observations.get(evidence), ...replacement }));
        return forgedRelation;
      },
      naiveMembershipRead(evidence) {
        const value = observations.get(evidence);
        if (!value) throw new TypeError('unknown evidence');
        return value.pseMinimum;
      },
    }),
  });
}

test('membership-only reader leaks a projection to a holder without recipient authority', () => {
  const x = experiment(), s = x.session(), evidence = x.seal(s);
  assert.equal(x.testOnly.naiveMembershipRead(evidence), 'PSE-only-test-observation');
  assert.throws(() => x.reader.readForPse(evidence, s.root), /relation rejected/);
  assert.throws(() => x.reader.readForPse(evidence, s.provider), /relation rejected/);
  assert.equal(x.testOnly.counters().projectionReads, 0);
});

test('separate PSE and R minima survive the ordered PSE-then-R use', () => {
  const x = experiment(), s = x.session(), evidence = x.seal(s);
  assert.equal(x.reader.readForPse(evidence, s.pse), 'PSE-only-test-observation');
  assert.equal(x.reader.readForR(evidence, s.r), 'R-only-test-observation');
  assert.equal(x.testOnly.counters().projectionReads, 2);
  assert.deepEqual(Reflect.ownKeys(evidence), []);
  assert.deepEqual(Reflect.ownKeys(s.root), []);
  assert.deepEqual(Reflect.ownKeys(s.provider), ['invalidate']);
});

for (const recipient of ['Pse', 'R']) {
  const method = `readFor${recipient}`;
  const proper = recipient === 'Pse' ? 'pse' : 'r';
  const opposite = recipient === 'Pse' ? 'r' : 'pse';
  const cases = [
    ['unsealed evidence', (x,s,e) => [opaque(), s[proper]]],
    ['copied evidence', (x,s,e) => [Object.freeze({ ...e }), s[proper]]],
    ['proxied evidence', (x,s,e) => [new Proxy(e, { get: x.testOnly.getTrap }), s[proper]]],
    ['forged recipient', (x,s,e) => [e, opaque()]],
    ['copied recipient', (x,s,e) => [e, Object.freeze({ ...s[proper] })]],
    ['proxied recipient', (x,s,e) => [e, new Proxy(s[proper], { get: x.testOnly.getTrap })]],
    ['wrong recipient kind', (x,s,e) => [e, s[opposite]]],
    ['another genuine session recipient', (x,s,e) => [e, x.session()[proper]]],
    ['another factory recipient', (x,s,e) => [e, x.session(opaque())[proper]]],
    ['operation association changed', (x,s,e) => [x.testOnly.resealWith(e,{operation:opaque()}), s[proper]]],
    ['lifetime association changed', (x,s,e) => [x.testOnly.resealWith(e,{lifetime:opaque()}), s[proper]]],
    ['factory association changed', (x,s,e) => [x.testOnly.resealWith(e,{factory:opaque()}), s[proper]]],
    ['root as recipient', (x,s,e) => [e,s.root]],
    ['provider as recipient', (x,s,e) => [e,s.provider]],
  ];
  for (const [label, attack] of cases) {
    test(`${recipient}: ${label} rejects before projection disclosure`, () => {
      const x=experiment(), s=x.session(), evidence=x.seal(s);
      const args=attack(x,s,evidence);
      assert.throws(() => x.reader[method](...args), /relation rejected/);
      assert.deepEqual(x.testOnly.counters(), {projectionReads:0, attackerCallbacks:0});
    });
  }
  test(`${recipient}: changed receiver rejects`, () => {
    const x=experiment(), s=x.session(), evidence=x.seal(s);
    assert.throws(() => x.reader[method].call(opaque(),evidence,s[proper]), /wrong reader receiver/);
    assert.equal(x.testOnly.counters().projectionReads,0);
  });
  test(`${recipient}: one shared invalidation rejects subsequent reads`, () => {
    const x=experiment(), s=x.session(), evidence=x.seal(s);
    s.provider.invalidate();
    assert.throws(() => x.reader[method](evidence,s[proper]), /inactive F04/);
    assert.equal(x.testOnly.counters().projectionReads,0);
  });
}

test('authentic token leakage defeats receiver allowlisting: retained non-escape duty', () => {
  const x=experiment(), s=x.session(), evidence=x.seal(s);
  // Negative architectural control: a malicious holder of both objects can use
  // the reader. The runtime cannot identify its module/caller stack. A production
  // source/import proof must ensure orchestration cannot obtain this pair.
  const leakedReader=x.reader, leakedToken=s.r;
  assert.equal(leakedReader.readForR(evidence,leakedToken), 'R-only-test-observation');
});

test('first fully genuine foreign tuple is indistinguishable absent expected origin', () => {
  const x=experiment(), first=x.session(), second=x.session();
  const firstEvidence=x.seal(first), secondEvidence=x.seal(second);
  assert.equal(x.reader.readForR(firstEvidence,first.r), 'R-only-test-observation');
  assert.equal(x.reader.readForR(secondEvidence,second.r), 'R-only-test-observation');
  // No assertion that a runtime call knows which tuple the root should construct.
  assert.throws(() => x.reader.readForR(firstEvidence,second.r), /relation rejected/);
});

test('global evidence consumed bit would destroy the required later R use', () => {
  const x=experiment(), s=x.session(), evidence=x.seal(s);
  const naiveConsumed=new WeakSet();
  const naiveUse=fn=>{
    if(naiveConsumed.has(evidence))throw new TypeError('already consumed globally');
    naiveConsumed.add(evidence);return fn();
  };
  assert.equal(naiveUse(()=>x.reader.readForPse(evidence,s.pse)), 'PSE-only-test-observation');
  assert.throws(()=>naiveUse(()=>x.reader.readForR(evidence,s.r)), /consumed globally/);
  // The authenticated per-recipient read itself preserves R's later proof.
  assert.equal(x.reader.readForR(evidence,s.r), 'R-only-test-observation');
});
