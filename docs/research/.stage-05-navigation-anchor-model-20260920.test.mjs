// Pure necessary-condition model; not a classifier, retry protocol or SQL role.
import assert from 'node:assert/strict';
import test from 'node:test';

const MAX = 9223372036854775807n;
function version(value) {
  assert.equal(typeof value, 'bigint');
  assert.ok(value >= 0n && value <= MAX, 'version domain');
  return value;
}

// Bindings and physical Action attempts are intentionally separate sets.
// Status, canonical bytes, actor/source authority and retry eligibility are
// additional obligations, not inferred from this mathematical projection.
function anchor(requestBase, bindings, attempts) {
  version(requestBase);
  const owners = new Map();
  for (const binding of bindings) {
    assert.ok(!owners.has(binding.owner), 'duplicate binding owner');
    assert.equal(version(binding.t), requestBase, 'Request was rebased');
    version(binding.w);
    owners.set(binding.owner, binding);
  }
  assert.ok(owners.size > 0, 'missing accepting binding');
  const physicalOwners = new Set();
  const committed = [];
  for (const attempt of attempts) {
    assert.ok(owners.has(attempt.owner), 'attempt lacks exact binding');
    assert.ok(!physicalOwners.has(attempt.owner), 'duplicate physical attempt');
    physicalOwners.add(attempt.owner);
    assert.ok(['PENDING', 'ABORTED', 'COMMITTED'].includes(attempt.visibility));
    if (attempt.visibility === 'COMMITTED') {
      assert.equal(version(attempt.publication), requestBase + 1n, 'wrong publication version');
      committed.push(attempt);
    } else assert.equal(attempt.publication, null, 'unpublished attempt has publication');
  }
  assert.ok(committed.length <= 1, 'multiple publishing attempts');
  if (committed.length) {
    for (const attempt of attempts) if (attempt !== committed[0]) {
      assert.equal(attempt.visibility, 'ABORTED', 'publication with another live attempt');
    }
  }
  return {
    // A ghost proof measure, NEVER a synthesized SQLite proof key.
    transcriptBudget: requestBase + 1n,
    publication: committed[0]?.publication ?? null,
    // Keep every binding, including one whose Action attempt is not yet born.
    baseObligations: bindings.map(b => ({ owner: b.owner, t: b.t, w: b.w })),
  };
}

function historicalActionEdge(sourceBase, targetPublication, targetBase) {
  version(sourceBase); version(targetPublication); version(targetBase);
  assert.ok(targetPublication > 0n && targetPublication <= sourceBase, 'not an earlier visible publication');
  assert.equal(targetBase + 1n, targetPublication, 'target lacks exact publication anchor');
  assert.ok(targetBase + 1n < sourceBase + 1n, 'Action budget must decrease');
  return targetBase + 1n;
}

test('committed navigation anchors at its publishing version, not first owner Workspace', () => {
  const result = anchor(3n, [
    { owner: 'M1', t: 3n, w: 1n }, { owner: 'M2', t: 3n, w: 2n },
  ], [
    { owner: 'M1', visibility: 'ABORTED', publication: null },
    { owner: 'M2', visibility: 'COMMITTED', publication: 4n },
  ]);
  assert.equal(result.publication, 4n);
  assert.equal(result.transcriptBudget, 4n);
  assert.deepEqual(result.baseObligations.map(b => b.w), [1n, 2n]);
});

test('unpublished Request retains every binding before any Action attempt exists', () => {
  const bindings = [{ owner: 'M1', t: 3n, w: 1n }, { owner: 'M2', t: 3n, w: 2n }];
  const result = anchor(3n, bindings, []);
  assert.equal(result.publication, null);
  assert.equal(result.baseObligations.length, 2);
  const laterOnly = anchor(3n, bindings, [{ owner: 'M2', visibility: 'PENDING', publication: null }]);
  assert.deepEqual(laterOnly.baseObligations, result.baseObligations);
});

test('published external Action dependencies strictly lower the Transcript budget', () => {
  for (let source = 1n; source <= 40n; source++) {
    for (let publication = 1n; publication <= source; publication++) {
      assert.equal(historicalActionEdge(source, publication, publication - 1n), publication);
    }
  }
  assert.throws(() => historicalActionEdge(3n, 4n, 3n), /earlier visible/);
  assert.throws(() => historicalActionEdge(3n, 3n, 3n), /publication anchor/);
  assert.throws(() => historicalActionEdge(3n, 0n, 0n), /earlier visible/);
});

test('rebasing, duplicate publication and missing binding cannot gain an anchor', () => {
  const bindings = [{ owner: 'M1', t: 3n, w: 1n }, { owner: 'M2', t: 3n, w: 2n }];
  assert.throws(() => anchor(3n, [bindings[0], { ...bindings[1], t: 4n }], []), /rebased/);
  assert.throws(() => anchor(3n, bindings, bindings.map(b => ({ owner: b.owner, visibility: 'COMMITTED', publication: 4n }))), /multiple publishing/);
  assert.throws(() => anchor(3n, bindings, [{ owner: 'M3', visibility: 'PENDING', publication: null }]), /exact binding/);
  assert.throws(() => anchor(3n, bindings, [
    { owner: 'M1', visibility: 'PENDING', publication: null },
    { owner: 'M2', visibility: 'COMMITTED', publication: 4n },
  ]), /another live/);
});

test('plan-local and same-owner preceding Action ranks are distinct from publication', () => {
  const planEarlier = 1n, planCurrent = 2n;
  assert.ok(planEarlier < planCurrent);
  const preceding = { owner: 'M', first: 4n, next: 6n };
  const current = { owner: 'M', first: 9n, next: 10n };
  assert.equal(preceding.owner, current.owner);
  assert.ok(preceding.first < preceding.next && preceding.next <= current.first);
  assert.ok(preceding.first < current.first);
  // Across owners, a smaller sequence by itself supplies no ordering relation.
  assert.notEqual({ ...preceding, owner: 'OTHER' }.owner, current.owner);
});

test('ghost root budget uses exact bigint and never becomes an invented proof', () => {
  const root = anchor(MAX, [{ owner: 'M', t: MAX, w: MAX }], []);
  assert.equal(root.transcriptBudget, 9223372036854775808n);
  assert.equal(root.publication, null);
  assert.deepEqual(root.baseObligations, [{ owner: 'M', t: MAX, w: MAX }]);
  assert.equal(historicalActionEdge(MAX, MAX, MAX - 1n), MAX);
  assert.throws(() => anchor(Number(MAX), [], []));
  assert.throws(() => anchor(-1n, [], []), /version domain/);
  assert.throws(() => anchor(MAX, [{ owner: 'M', t: MAX, w: MAX }], [
    { owner: 'M', visibility: 'COMMITTED', publication: MAX + 1n },
  ]), /version domain/);
});
