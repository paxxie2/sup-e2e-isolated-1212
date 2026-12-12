import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countMultiplesOfSeven,
  sumMultiplesOfSeven,
  sumNonMultiplesOfSeven,
} from '../src/math.mjs';

test('keeps existing add, sumMultiplesOfSeven, and countMultiplesOfSeven behavior intact', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
  assert.equal(sumMultiplesOfSeven([-14, 0, 3, 7]), -7);
  assert.equal(countMultiplesOfSeven([-14, 0, 3, 7]), 3);
});

test('sums positive, negative, and duplicate non-multiples of 7 while excluding multiples and zero', () => {
  assert.equal(sumNonMultiplesOfSeven([1, 2, 3]), 6);
  assert.equal(sumNonMultiplesOfSeven([1, 7, 2, 14, 3]), 6);
  assert.equal(sumNonMultiplesOfSeven([-1, -2, -8]), -11);
  assert.equal(sumNonMultiplesOfSeven([-21, 7, -3, 14, 5, -2]), 0);
  assert.equal(sumNonMultiplesOfSeven([0, -0, 5, -2, 7, -14]), 3);

  assert.equal(sumNonMultiplesOfSeven([3, 3, 3]), 9);
  assert.equal(sumNonMultiplesOfSeven([-5, -5, 0, 7, 2, 2]), -6);
});

test('returns 0 for empty arrays and arrays with only multiples of 7 or zero', () => {
  assert.ok(Object.is(sumNonMultiplesOfSeven([]), 0));
  assert.ok(Object.is(sumNonMultiplesOfSeven([0]), 0));
  assert.ok(Object.is(sumNonMultiplesOfSeven([-0]), 0));
  assert.ok(Object.is(sumNonMultiplesOfSeven([7, -14, 21, 0, -0]), 0));
});

test('throws TypeError for sparse arrays and prototype-shadowed holes', () => {
  assert.throws(() => sumNonMultiplesOfSeven(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => sumNonMultiplesOfSeven([1, , 2]), TypeError);

  const deleted = [1, 2, 3];
  delete deleted[1];
  assert.throws(() => sumNonMultiplesOfSeven(deleted), TypeError);

  Array.prototype[1] = 1;
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => sumNonMultiplesOfSeven([1, , 2]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('throws TypeError for non-arrays and invalid element types', () => {
  const nonArrays = [
    null,
    undefined,
    '1',
    1,
    {},
    { 0: 1, length: 1 },
    new Int32Array([1, 2]),
    new Set([1]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => sumNonMultiplesOfSeven(input), TypeError);
  }

  const invalidElements = [
    '1',
    1n,
    true,
    false,
    null,
    undefined,
    {},
    [1],
    Symbol('1'),
    new Number(1),
    1.5,
    0.1,
    -2.25,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => sumNonMultiplesOfSeven([element]), TypeError);
  }
});

test('handles safe integer boundaries, JS number order, and rejects unsafe integers', () => {
  assert.equal(
    sumNonMultiplesOfSeven([Number.MAX_SAFE_INTEGER]),
    Number.MAX_SAFE_INTEGER,
  );
  assert.equal(
    sumNonMultiplesOfSeven([Number.MIN_SAFE_INTEGER]),
    Number.MIN_SAFE_INTEGER,
  );
  assert.equal(
    sumNonMultiplesOfSeven([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]),
    0,
  );
  assert.equal(
    sumNonMultiplesOfSeven([9007199254740988, -9007199254740988]),
    0,
  );
  assert.equal(
    sumNonMultiplesOfSeven([9007199254740988, 5, -9007199254740988]),
    5,
  );

  assert.equal(
    sumNonMultiplesOfSeven([
      Number.MAX_SAFE_INTEGER,
      2,
      Number.MIN_SAFE_INTEGER,
    ]),
    1,
  );
  assert.equal(
    sumNonMultiplesOfSeven([
      Number.MAX_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      2,
    ]),
    2,
  );

  assert.throws(
    () => sumNonMultiplesOfSeven([Number.MAX_SAFE_INTEGER + 1]),
    TypeError,
  );
  assert.throws(
    () => sumNonMultiplesOfSeven([Number.MIN_SAFE_INTEGER - 1]),
    TypeError,
  );
  assert.throws(() => sumNonMultiplesOfSeven([1e20]), TypeError);
  assert.throws(() => sumNonMultiplesOfSeven([-1e20]), TypeError);
});

test('does not mutate input arrays on valid or failing calls', () => {
  const validInput = [14, 3, -7, 0, -5];
  const validSnapshot = [...validInput];
  assert.equal(sumNonMultiplesOfSeven(validInput), -2);
  assert.deepEqual(validInput, validSnapshot);

  const invalidInput = [3, '5'];
  const invalidSnapshot = [...invalidInput];
  assert.throws(() => sumNonMultiplesOfSeven(invalidInput), TypeError);
  assert.deepEqual(invalidInput, invalidSnapshot);
});

test('reads own-property getter once and uses the first safe integer value', () => {
  const valuesWithStringChange = [0, 2];
  let stringChangeReads = 0;
  Object.defineProperty(valuesWithStringChange, 0, {
    enumerable: true,
    configurable: true,
    get() {
      stringChangeReads += 1;
      return stringChangeReads === 1 ? 5 : '5';
    },
  });

  assert.equal(sumNonMultiplesOfSeven(valuesWithStringChange), 7);
  assert.equal(stringChangeReads, 1);

  const valuesWithIntegerChange = [0, 2];
  let integerChangeReads = 0;
  Object.defineProperty(valuesWithIntegerChange, 0, {
    enumerable: true,
    configurable: true,
    get() {
      integerChangeReads += 1;
      return integerChangeReads === 1 ? 5 : 7;
    },
  });

  assert.equal(sumNonMultiplesOfSeven(valuesWithIntegerChange), 7);
  assert.equal(integerChangeReads, 1);

  const failingValues = [0, 'bad'];
  let failingReads = 0;
  Object.defineProperty(failingValues, 0, {
    enumerable: true,
    configurable: true,
    get() {
      failingReads += 1;
      return failingReads === 1 ? 5 : '5';
    },
  });

  assert.throws(() => sumNonMultiplesOfSeven(failingValues), TypeError);
  assert.equal(failingReads, 1);
});
