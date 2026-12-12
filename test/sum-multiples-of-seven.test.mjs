import assert from 'node:assert/strict';
import test from 'node:test';
import { add, sumMultiplesOfSeven } from '../src/math.mjs';

test('keeps existing add behavior intact', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});

test('sums positive, negative, zero, and duplicate multiples of 7', () => {
  assert.equal(sumMultiplesOfSeven([7, 14, 21]), 42);
  assert.equal(sumMultiplesOfSeven([1, 7, 2, 14, 3]), 21);
  assert.equal(sumMultiplesOfSeven([-7, -14]), -21);
  assert.equal(sumMultiplesOfSeven([-21, 7, -3, 14]), 0);

  assert.equal(sumMultiplesOfSeven([0]), 0);
  const negZeroResult = sumMultiplesOfSeven([-0]);
  assert.ok(Object.is(negZeroResult, 0));
  assert.equal(sumMultiplesOfSeven([0, 7, -0]), 7);

  assert.equal(sumMultiplesOfSeven([7, 7, 7]), 21);
  assert.equal(sumMultiplesOfSeven([-14, -14, 7, 7]), -14);
});

test('returns 0 for empty arrays and arrays with no multiples of 7', () => {
  assert.equal(sumMultiplesOfSeven([]), 0);
  assert.equal(sumMultiplesOfSeven([1, 2, 3, -1, -6, 8]), 0);
});

test('throws TypeError for sparse arrays and prototype-shadowed holes', () => {
  assert.throws(() => sumMultiplesOfSeven(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => sumMultiplesOfSeven([7, , 14]), TypeError);

  const deleted = [7, 14, 21];
  delete deleted[1];
  assert.throws(() => sumMultiplesOfSeven(deleted), TypeError);

  Array.prototype[1] = 7;
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => sumMultiplesOfSeven([7, , 14]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('throws TypeError for non-arrays and invalid element types', () => {
  const nonArrays = [
    null,
    undefined,
    '7',
    7,
    {},
    { 0: 7, length: 1 },
    new Int32Array([7, 14]),
    new Set([7]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => sumMultiplesOfSeven(input), TypeError);
  }

  const invalidElements = [
    '7',
    7n,
    true,
    false,
    null,
    undefined,
    {},
    [7],
    Symbol('7'),
    new Number(7),
    7.5,
    0.1,
    -7.25,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => sumMultiplesOfSeven([element]), TypeError);
  }
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(sumMultiplesOfSeven([9007199254740988]), 9007199254740988);
  assert.equal(sumMultiplesOfSeven([-9007199254740988]), -9007199254740988);

  assert.equal(sumMultiplesOfSeven([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(sumMultiplesOfSeven([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(
    sumMultiplesOfSeven([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER, 7]),
    7,
  );
  assert.equal(sumMultiplesOfSeven([9007199254740985]), 0);

  assert.throws(
    () => sumMultiplesOfSeven([Number.MAX_SAFE_INTEGER + 1]),
    TypeError,
  );
  assert.throws(
    () => sumMultiplesOfSeven([Number.MIN_SAFE_INTEGER - 1]),
    TypeError,
  );
  assert.throws(() => sumMultiplesOfSeven([1e20]), TypeError);
  assert.throws(() => sumMultiplesOfSeven([-1e20]), TypeError);

  assert.equal(
    sumMultiplesOfSeven([9007199254740988, 7, -9007199254740988]),
    8,
  );
  assert.equal(
    sumMultiplesOfSeven([-9007199254740988, 9007199254740988, 7]),
    7,
  );
});

test('does not mutate input arrays on valid or failing calls', () => {
  const validInput = [14, 3, -7, 0];
  const validSnapshot = [...validInput];
  assert.equal(sumMultiplesOfSeven(validInput), 7);
  assert.deepEqual(validInput, validSnapshot);

  const invalidInput = [7, '14'];
  const invalidSnapshot = [...invalidInput];
  assert.throws(() => sumMultiplesOfSeven(invalidInput), TypeError);
  assert.deepEqual(invalidInput, invalidSnapshot);
});

test('reads own-property getter once and uses the first safe integer value', () => {
  const values = [0, 7];
  let reads = 0;
  Object.defineProperty(values, 0, {
    enumerable: true,
    configurable: true,
    get() {
      reads += 1;
      return reads === 1 ? 14 : '14';
    },
  });

  assert.equal(sumMultiplesOfSeven(values), 21);
  assert.equal(reads, 1);

  const failingValues = [0, 'bad'];
  let failingReads = 0;
  Object.defineProperty(failingValues, 0, {
    enumerable: true,
    configurable: true,
    get() {
      failingReads += 1;
      return failingReads === 1 ? 14 : '14';
    },
  });

  assert.throws(() => sumMultiplesOfSeven(failingValues), TypeError);
  assert.equal(failingReads, 1);
});
