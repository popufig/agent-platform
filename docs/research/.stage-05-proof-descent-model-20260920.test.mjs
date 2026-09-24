// Abstract arithmetic research only. This is NOT a database classifier,
// production traversal, selected recipient protocol, or native-driver test.
import assert from 'node:assert/strict';
import test from 'node:test';

const MAX = 9223372036854775807n;
function coordinate(value) {
  assert.equal(typeof value, 'bigint');
  assert.ok(value >= 0n && value <= MAX);
  return value;
}
function pair(t, w) { return { t: coordinate(t), w: coordinate(w) }; }
function rank(value) { return coordinate(value.t) + coordinate(value.w); }

// This arithmetic guard assumes the caller already has a complete observation
// of the exact proof/publisher relation. It grants no right to obtain that data.
function descend(cap, kind, version, publisherBase) {
  rank(cap);
  coordinate(version);
  assert.ok(kind === 'T' || kind === 'W');
  assert.ok(version > 0n);
  rank(publisherBase);
  const own = kind === 'T' ? 't' : 'w';
  const other = kind === 'T' ? 'w' : 't';
  assert.ok(version <= cap[own], 'proof lies outside the contextual bound');
  assert.equal(publisherBase[own] + 1n, version, 'publisher does not precede its own proof');
  assert.ok(publisherBase[other] <= cap[other], 'other-axis future dependency');
  assert.ok(rank(publisherBase) < rank(cap), 'rank must strictly decrease');
  return pair(publisherBase.t, publisherBase.w);
}

function history(events) {
  let current = pair(0n, 0n);
  const transcript = new Map(), workspace = new Map();
  const cuts = [current];
  for (const event of events) {
    const base = current;
    const dt = event === 'T' || event === 'TW' ? 1n : 0n;
    const dw = event === 'W' || event === 'TW' ? 1n : 0n;
    current = pair(base.t + dt, base.w + dw);
    if (dt) transcript.set(current.t, { version: current.t, base });
    if (dw) workspace.set(current.w, { version: current.w, base });
    cuts.push(current);
  }
  return { transcript, workspace, cuts };
}

test('abstract terminal histories preserve contextual pair descent at every retained cut', t => {
  const alphabet = ['T', 'W', 'TW', 'NONE'];
  let histories = 0, edges = 0;
  // Finite exhaustive check complements the induction argument in the proposal;
  // it is not an assertion that length seven covers real retained histories.
  for (let length = 0; length <= 7; length++) {
    for (let encoded = 0; encoded < 4 ** length; encoded++) {
      let rest = encoded;
      const events = [];
      for (let i = 0; i < length; i++) { events.push(alphabet[rest % 4]); rest = Math.floor(rest / 4); }
      const h = history(events);
      for (const cap of h.cuts) {
        for (const kind of ['T', 'W']) {
          const proofs = kind === 'T' ? h.transcript : h.workspace;
          const ceiling = kind === 'T' ? cap.t : cap.w;
          for (let v = 1n; v <= ceiling; v++) {
            const p = proofs.get(v);
            const base = descend(cap, kind, v, p.base);
            // Each nonzero coordinate of this base resolves to a retained proof.
            if (base.t) assert.ok(h.transcript.has(base.t));
            if (base.w) assert.ok(h.workspace.has(base.w));
            edges++;
          }
        }
      }
      histories++;
    }
  }
  assert.equal(histories, 21845);
  t.diagnostic(JSON.stringify({ abstractHistories: histories, contextualEdges: edges, maximumEventLength: 7 }));
});

test('same-publisher T/W publication points to pre-publication bases, not sibling proofs', () => {
  const h = history(['W', 'T', 'TW']);
  const cap = h.cuts.at(-1);
  assert.deepEqual(cap, pair(2n, 2n));
  assert.deepEqual(descend(cap, 'T', 2n, h.transcript.get(2n).base), pair(1n, 1n));
  assert.deepEqual(descend(cap, 'W', 2n, h.workspace.get(2n).base), pair(1n, 1n));
  assert.throws(() => descend(pair(1n, 1n), 'T', 2n, pair(1n, 1n)), /contextual bound/);
});

test('own-axis predecessor checks alone admit an impossible alternating cycle', () => {
  // Corrupt arithmetic countermodel, NOT a committed native-database fixture.
  const t1Base = pair(0n, 1n), w1Base = pair(1n, 0n);
  assert.equal(t1Base.t + 1n, 1n);
  assert.equal(w1Base.w + 1n, 1n);
  const afterT = descend(pair(1n, 1n), 'T', 1n, t1Base);
  assert.throws(() => descend(afterT, 'W', 1n, w1Base), /other-axis future/);
  const afterW = descend(pair(1n, 1n), 'W', 1n, w1Base);
  assert.throws(() => descend(afterW, 'T', 1n, t1Base), /other-axis future/);
});

test('the other version may remain equal; max-version rank and Number arithmetic are insufficient', () => {
  const cap = pair(2n, 100n), base = pair(1n, 100n);
  assert.deepEqual(descend(cap, 'T', 2n, base), base);
  assert.equal(cap.t > cap.w ? cap.t : cap.w, base.t > base.w ? base.t : base.w);
  const high = pair(MAX, MAX), lower = pair(MAX - 1n, MAX);
  assert.equal(rank(high), 18446744073709551614n);
  assert.deepEqual(descend(high, 'T', MAX, lower), lower);
  assert.throws(() => pair(Number(MAX), MAX));
  assert.throws(() => pair(-1n, 0n));
  assert.throws(() => pair(MAX + 1n, 0n));
  assert.throws(() => descend(pair(1n, 1n), 'T', 0n, pair(0n, 0n)));
});

test('navigation Request retry does not have a decreasing bound at its first owner', () => {
  // Abstract permitted base pattern: T is unchanged while intervening work
  // changes W. This is not a claim that the future retry writer is implemented.
  const firstOwner = pair(3n, 1n), laterOwner = pair(3n, 2n);
  assert.equal(firstOwner.t, laterOwner.t);
  assert.ok(rank(laterOwner) > rank(firstOwner));
  assert.throws(() => descend(firstOwner, 'W', 2n, pair(3n, 1n)), /contextual bound/);
  assert.deepEqual(descend(laterOwner, 'W', 2n, pair(3n, 1n)), firstOwner);
});

test('same-mutation preceding Action order is a separate rank, not a global mutation sequence', () => {
  const output = { first: 9n, next: 10n };
  const contributor = { first: 4n, next: 6n };
  assert.ok(contributor.first < contributor.next && contributor.next <= output.first);
  assert.ok(contributor.first < output.first);
  // A different mutation may start from one again; no cross-owner comparison.
  const otherOwner = { first: 1n, next: 2n };
  assert.ok(otherOwner.first < output.first);
  assert.notDeepEqual({ owner: 'M1', sequence: otherOwner.first }, { owner: 'M2', sequence: otherOwner.first });
});
