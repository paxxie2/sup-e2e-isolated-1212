import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countMultiplesOfSeven, sumMultiplesOfSeven } from '../src/math.mjs';

test('keeps existing add and sumMultiplesOfSeven behavior intact', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
  assert.equal(sumMultiplesOfSeven([-14, 0, 3, 7]), -7);
});

test('counts positive, negative, zero, and duplicate multiples of 7', () => {
  assert.equal(countMultiplesOfSeven([7, 14, 21]), 3);
  assert.equal(countMultiplesOfSeven([1, 7, 2, 14, 3]), 2);
  assert.equal(countMultiplesOfSeven([-7, -14]), 2);
  assert.equal(countMultiplesOfSeven([-21, 7, -3, 14]), 3);

  assert.equal(countMultiplesOfSeven([0]), 1);
  assert.equal(countMultiplesOfSeven([-0]), 1);
  assert.equal(countMultiplesOfSeven([0, -0, 7, -7]), 4);

  assert.equal(countMultiplesOfSeven([7, 7, 7]), 3);
  assert.equal(countMultiplesOfSeven([-14, -14, 0, 0, 7]), 5);
});

test('returns 0 for empty arrays and arrays with no multiples of 7', () => {
  assert.equal(countMultiplesOfSeven([]), 0);
  assert.equal(countMultiplesOfSeven([1, 2, 3, -1, -6, 8]), 0);
});

test('throws TypeError for sparse arrays and prototype-shadowed holes', () => {
  assert.throws(() => countMultiplesOfSeven(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countMultiplesOfSeven([7, , 14]), TypeError);

  const deleted = [7, 14, 21];
  delete deleted[1];
  assert.throws(() => countMultiplesOfSeven(deleted), TypeError);

  Array.prototype[1] = 7;
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countMultiplesOfSeven([7, , 14]), TypeError);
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
    assert.throws(() => countMultiplesOfSeven(input), TypeError);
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
    assert.throws(() => countMultiplesOfSeven([element]), TypeError);
  }
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(countMultiplesOfSeven([9007199254740988, -9007199254740988]), 2);
  assert.equal(
    countMultiplesOfSeven([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]),
    0,
  );
  assert.equal(
    countMultiplesOfSeven([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER, 7]),
    1,
  );
  assert.equal(countMultiplesOfSeven([9007199254740985]), 0);

  assert.throws(
    () => countMultiplesOfSeven([Number.MAX_SAFE_INTEGER + 1]),
    TypeError,
  );
  assert.throws(
    () => countMultiplesOfSeven([Number.MIN_SAFE_INTEGER - 1]),
    TypeError,
  );
  assert.throws(() => countMultiplesOfSeven([1e20]), TypeError);
  assert.throws(() => countMultiplesOfSeven([-1e20]), TypeError);
});

test('does not mutate input arrays on valid or failing calls', () => {
  const validInput = [14, 3, -7, 0];
  const validSnapshot = [...validInput];
  assert.equal(countMultiplesOfSeven(validInput), 3);
  assert.deepEqual(validInput, validSnapshot);

  const invalidInput = [7, '14'];
  const invalidSnapshot = [...invalidInput];
  assert.throws(() => countMultiplesOfSeven(invalidInput), TypeError);
  assert.deepEqual(invalidInput, invalidSnapshot);
});

test('reads own-property getter once and uses the first safe integer value', () => {
  const valuesWithStringChange = [0, 7];
  let stringChangeReads = 0;
  Object.defineProperty(valuesWithStringChange, 0, {
    enumerable: true,
    configurable: true,
    get() {
      stringChangeReads += 1;
      return stringChangeReads === 1 ? 14 : '14';
    },
  });

  assert.equal(countMultiplesOfSeven(valuesWithStringChange), 2);
  assert.equal(stringChangeReads, 1);

  const valuesWithIntegerChange = [0, 7];
  let integerChangeReads = 0;
  Object.defineProperty(valuesWithIntegerChange, 0, {
    enumerable: true,
    configurable: true,
    get() {
      integerChangeReads += 1;
      return integerChangeReads === 1 ? 14 : 1;
    },
  });

  assert.equal(countMultiplesOfSeven(valuesWithIntegerChange), 2);
  assert.equal(integerChangeReads, 1);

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

  assert.throws(() => countMultiplesOfSeven(failingValues), TypeError);
  assert.equal(failingReads, 1);
});
