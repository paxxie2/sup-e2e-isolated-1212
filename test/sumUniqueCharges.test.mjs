import assert from 'node:assert/strict';
import test from 'node:test';
import { add, sumUniqueCharges } from '../src/math.mjs';

test('sumUniqueCharges deduplicates identical charges and preserves input', () => {
  const events = Object.freeze([
    Object.freeze({ id: 'a', cents: 100 }),
    Object.freeze({ id: 'b', cents: 250 }),
    Object.freeze({ id: 'a', cents: 100 }),
  ]);
  const snapshot = structuredClone(events);

  assert.equal(sumUniqueCharges(events), 350);
  assert.deepEqual(events, snapshot);
});

test('sumUniqueCharges returns 0 for an empty array', () => {
  const events = [];
  assert.equal(sumUniqueCharges(events), 0);
  assert.deepEqual(events, []);
});

test('sumUniqueCharges supports 0 cents and special property names as ids', () => {
  assert.equal(
    sumUniqueCharges([
      { id: 'free', cents: 0 },
      { id: 'free', cents: 0 },
      { id: '__proto__', cents: 50 },
      { id: 'constructor', cents: 25 },
      { id: '__proto__', cents: 50 },
    ]),
    75,
  );
});

test('sumUniqueCharges accepts whitespace-only non-empty string ids', () => {
  assert.equal(sumUniqueCharges([{ id: ' ', cents: 100 }]), 100);
  assert.equal(
    sumUniqueCharges([
      { id: ' ', cents: 100 },
      { id: ' ', cents: 100 },
      { id: '   ', cents: 50 },
    ]),
    150,
  );
});

test('sumUniqueCharges throws RangeError when total exceeds Number.MAX_SAFE_INTEGER', () => {
  assert.throws(
    () =>
      sumUniqueCharges([
        { id: 'a', cents: Number.MAX_SAFE_INTEGER },
        { id: 'b', cents: 2 },
      ]),
    RangeError,
  );

  assert.throws(
    () =>
      sumUniqueCharges([
        { id: 'a', cents: Number.MAX_SAFE_INTEGER },
        { id: 'b', cents: 1 },
      ]),
    RangeError,
  );

  assert.equal(
    sumUniqueCharges([
      { id: 'a', cents: Number.MAX_SAFE_INTEGER },
      { id: 'a', cents: Number.MAX_SAFE_INTEGER },
      { id: 'b', cents: 0 },
    ]),
    Number.MAX_SAFE_INTEGER,
  );
});

test('sumUniqueCharges throws TypeError when same id has conflicting cents', () => {
  assert.throws(
    () =>
      sumUniqueCharges([
        { id: 'a', cents: 100 },
        { id: 'a', cents: 200 },
      ]),
    TypeError,
  );
});

test('sumUniqueCharges throws TypeError for non-array input or invalid entries', () => {
  for (const invalidEvents of [null, undefined, {}, 'abc', 42]) {
    assert.throws(() => sumUniqueCharges(invalidEvents), TypeError);
  }

  for (const invalidEntry of [null, undefined, 'a', 100, []]) {
    assert.throws(() => sumUniqueCharges([invalidEntry]), TypeError);
  }

  const sparse = [];
  sparse.length = 1;
  assert.throws(() => sumUniqueCharges(sparse), TypeError);
});

test('sumUniqueCharges throws TypeError for invalid id or cents fields', () => {
  const invalidCases = [
    [{ cents: 100 }],
    [{ id: '', cents: 100 }],
    [{ id: 123, cents: 100 }],
    [{ id: null, cents: 100 }],
    [{ id: 'a' }],
    [{ id: 'a', cents: -1 }],
    [{ id: 'a', cents: 1.5 }],
    [{ id: 'a', cents: Number.NaN }],
    [{ id: 'a', cents: Number.POSITIVE_INFINITY }],
    [{ id: 'a', cents: Number.NEGATIVE_INFINITY }],
    [{ id: 'a', cents: Number.MAX_SAFE_INTEGER + 1 }],
    [{ id: 'a', cents: '100' }],
    [{ id: 'a', cents: 100n }],
  ];

  for (const events of invalidCases) {
    assert.throws(() => sumUniqueCharges(events), TypeError);
  }
});

test('add export remains unchanged alongside sumUniqueCharges', () => {
  assert.equal(add(10, 15), 25);
});
