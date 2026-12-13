import assert from 'node:assert/strict';
import test from 'node:test';
import { add, sumUniqueCharges } from '../src/math.mjs';

test('sumUniqueCharges deduplicates identical charge events and sums cents', () => {
  const events = [
    { id: 'a', cents: 100 },
    { id: 'b', cents: 250 },
    { id: 'a', cents: 100 },
  ];

  assert.equal(sumUniqueCharges(events), 350);
});

test('sumUniqueCharges supports negative safe integer cents as refunds and deduplicates them', () => {
  assert.equal(
    sumUniqueCharges([
      { id: 'a', cents: 100 },
      { id: 'b', cents: 250 },
      { id: 'a', cents: 100 },
      { id: 'c', cents: -50 },
    ]),
    300,
  );

  assert.equal(
    sumUniqueCharges([
      { id: 'a', cents: 100 },
      { id: 'b', cents: 250 },
      { id: 'a', cents: 100 },
      { id: 'c', cents: -50 },
      { id: 'c', cents: -50 },
    ]),
    300,
  );

  assert.equal(
    sumUniqueCharges([
      { id: 'a', cents: 100 },
      { id: 'b', cents: -250 },
      { id: 'b', cents: -250 },
    ]),
    -150,
  );
});

test('sumUniqueCharges handles zero cents, max safe integer, and special string ids', () => {
  assert.equal(
    sumUniqueCharges([
      { id: 'free', cents: 0 },
      { id: 'free', cents: 0 },
      { id: 'toString', cents: 40 },
      { id: '__proto__', cents: 60 },
      { id: '__proto__', cents: 60 },
    ]),
    100,
  );

  assert.equal(
    sumUniqueCharges([
      { id: 'max', cents: Number.MAX_SAFE_INTEGER },
      { id: 'max', cents: Number.MAX_SAFE_INTEGER },
    ]),
    Number.MAX_SAFE_INTEGER,
  );

  assert.equal(
    sumUniqueCharges([
      { id: 'min', cents: Number.MIN_SAFE_INTEGER },
      { id: 'min', cents: Number.MIN_SAFE_INTEGER },
    ]),
    Number.MIN_SAFE_INTEGER,
  );
});

test('sumUniqueCharges returns 0 for an empty array', () => {
  assert.equal(sumUniqueCharges([]), 0);
});

test('sumUniqueCharges does not mutate input array or event objects', () => {
  const first = Object.freeze({ id: 'a', cents: 100 });
  const second = Object.freeze({ id: 'b', cents: 250 });
  const duplicate = Object.freeze({ id: 'a', cents: 100 });
  const events = Object.freeze([first, second, duplicate]);

  assert.equal(sumUniqueCharges(events), 350);
  assert.deepEqual(events, [
    { id: 'a', cents: 100 },
    { id: 'b', cents: 250 },
    { id: 'a', cents: 100 },
  ]);
});

test('sumUniqueCharges throws TypeError when the same id has different cents', () => {
  assert.throws(
    () =>
      sumUniqueCharges([
        { id: 'a', cents: 100 },
        { id: 'a', cents: 150 },
      ]),
    TypeError,
  );

  assert.throws(
    () =>
      sumUniqueCharges([
        { id: 'c', cents: -50 },
        { id: 'c', cents: -60 },
      ]),
    TypeError,
  );

  assert.throws(
    () =>
      sumUniqueCharges([
        { id: 'a', cents: 100 },
        { id: 'a', cents: -100 },
      ]),
    TypeError,
  );
});

test('sumUniqueCharges throws TypeError for non-array events or invalid event entries', () => {
  for (const invalidInput of [null, undefined, 'events', 123, { id: 'a', cents: 100 }]) {
    assert.throws(() => sumUniqueCharges(invalidInput), TypeError);
  }

  for (const invalidEntry of [null, undefined, 'a', 100, []]) {
    assert.throws(() => sumUniqueCharges([invalidEntry]), TypeError);
  }
});

test('sumUniqueCharges accepts whitespace-only non-empty string ids', () => {
  assert.equal(sumUniqueCharges([{ id: ' ', cents: 100 }]), 100);
  assert.equal(
    sumUniqueCharges([
      { id: ' ', cents: 100 },
      { id: ' ', cents: 100 },
      { id: '  ', cents: 50 },
      { id: '\t\n', cents: 25 },
    ]),
    175,
  );
  assert.throws(
    () =>
      sumUniqueCharges([
        { id: ' ', cents: 100 },
        { id: ' ', cents: 200 },
      ]),
    TypeError,
  );
});

test('sumUniqueCharges accumulates exactly without intermediate rounding loss', () => {
  assert.equal(
    sumUniqueCharges([
      { id: 'a', cents: Number.MAX_SAFE_INTEGER },
      { id: 'b', cents: 1 },
      { id: 'c', cents: 1 },
      { id: 'd', cents: 1 },
    ]),
    9007199254740994,
  );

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
        { id: 'a', cents: Number.MIN_SAFE_INTEGER },
        { id: 'b', cents: -2 },
      ]),
    RangeError,
  );
});

test('sumUniqueCharges throws TypeError for invalid id values', () => {
  for (const invalidId of ['', null, undefined, 123, {}]) {
    assert.throws(() => sumUniqueCharges([{ id: invalidId, cents: 100 }]), TypeError);
  }
});

test('sumUniqueCharges throws TypeError for invalid cents values', () => {
  for (const invalidCents of [
    1.5,
    -1.5,
    NaN,
    Infinity,
    -Infinity,
    Number.MAX_SAFE_INTEGER + 1,
    Number.MIN_SAFE_INTEGER - 1,
    '100',
    '-50',
    null,
    undefined,
    100n,
    -50n,
  ]) {
    assert.throws(() => sumUniqueCharges([{ id: 'a', cents: invalidCents }]), TypeError);
  }
});

test('add behavior remains unchanged alongside sumUniqueCharges', () => {
  assert.equal(add(100, 250), 350);
});
