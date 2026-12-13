import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfFiftyThree,
  countNegativeNonMultiplesOfFiftyThree,
  countPositiveMultiplesOfFiftyThree,
  countPositiveNonMultiplesOfFiftyThree,
} from '../src/math.mjs';

test('counts strictly negative non-multiples of 53 including duplicates', () => {
  const mixedResult = countNegativeNonMultiplesOfFiftyThree([
    -1,
    -1,
    -2,
    -52,
    -53,
    -54,
    -106,
    0,
    -0,
    1,
    52,
    53,
    54,
    106,
  ]);
  assert.equal(mixedResult, 5);
  assert.equal(typeof mixedResult, 'number');

  assert.equal(countNegativeNonMultiplesOfFiftyThree([]), 0);
  assert.equal(countNegativeNonMultiplesOfFiftyThree([-1, -1, -2, -52, -54, -107]), 6);
  assert.equal(
    countNegativeNonMultiplesOfFiftyThree([0, -0, -53, -106, 1, 52, 53, 54, 106]),
    0,
  );
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  // -9007199254740991 % 53 === -1 (non-multiple); -9007199254740990 === -53 * 169947155749830
  assert.equal(countNegativeNonMultiplesOfFiftyThree([Number.MIN_SAFE_INTEGER]), 1);
  assert.equal(countNegativeNonMultiplesOfFiftyThree([Number.MIN_SAFE_INTEGER + 1]), 0);
  assert.equal(countNegativeNonMultiplesOfFiftyThree([Number.MIN_SAFE_INTEGER + 2]), 1);
  assert.equal(countNegativeNonMultiplesOfFiftyThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countNegativeNonMultiplesOfFiftyThree([Number.MAX_SAFE_INTEGER - 1]), 0);
  assert.equal(
    countNegativeNonMultiplesOfFiftyThree([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      Number.MIN_SAFE_INTEGER + 2,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MAX_SAFE_INTEGER,
    ]),
    2,
  );

  for (const unsafe of [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MIN_SAFE_INTEGER - 1,
    1e20,
    -1e20,
    -53 * (Number.MAX_SAFE_INTEGER + 1),
  ]) {
    assert.throws(() => countNegativeNonMultiplesOfFiftyThree([unsafe]), TypeError);
  }
});

test('throws TypeError for non-array inputs without coercion', () => {
  const nonArrays = [
    null,
    undefined,
    -1,
    '-1',
    true,
    {},
    { 0: -1, length: 1 },
    new Int32Array([-1]),
    new Set([-1]),
    Object.create(Array.prototype),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNegativeNonMultiplesOfFiftyThree(input), TypeError);
  }
});

test('throws TypeError for sparse holes including prototype-shadowed holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNegativeNonMultiplesOfFiftyThree([-1, , -2]), TypeError);
  assert.throws(() => countNegativeNonMultiplesOfFiftyThree(new Array(1)), TypeError);

  const deletedHole = [-1, -2];
  delete deletedHole[1];
  assert.throws(() => countNegativeNonMultiplesOfFiftyThree(deletedHole), TypeError);

  Object.defineProperty(Array.prototype, 1, {
    value: -1,
    configurable: true,
    writable: true,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countNegativeNonMultiplesOfFiftyThree([-1, , -2]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('throws TypeError for non-numbers, floats, and non-finite numbers without coercion', () => {
  const invalidElements = [
    '-1',
    '-53',
    -1n,
    -53n,
    true,
    false,
    null,
    undefined,
    Symbol('-1'),
    { valueOf: () => -1 },
    new Number(-1),
    [-1],
    -1.5,
    -0.5,
    -53.1,
    1.1,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countNegativeNonMultiplesOfFiftyThree([element]), TypeError);
  }
});

test('reads each own index getter strictly once and validates sequentially', () => {
  let reads0 = 0;
  let reads1 = 0;
  let reads2 = 0;
  const arr = [];
  Object.defineProperty(arr, 0, {
    enumerable: true,
    get() {
      reads0 += 1;
      return reads0 === 1 ? -1 : 'not-a-number';
    },
  });
  Object.defineProperty(arr, 1, {
    enumerable: true,
    get() {
      reads1 += 1;
      return reads1 === 1 ? -52 : -53;
    },
  });
  Object.defineProperty(arr, 2, {
    enumerable: true,
    get() {
      reads2 += 1;
      return reads2 === 1 ? -53 : -2;
    },
  });

  assert.equal(countNegativeNonMultiplesOfFiftyThree(arr), 2);
  assert.equal(reads0, 1);
  assert.equal(reads1, 1);
  assert.equal(reads2, 1);

  let trailingReads = 0;
  const badFirst = ['bad'];
  Object.defineProperty(badFirst, 1, {
    enumerable: true,
    get() {
      trailingReads += 1;
      return -1;
    },
  });
  assert.throws(() => countNegativeNonMultiplesOfFiftyThree(badFirst), TypeError);
  assert.equal(trailingReads, 0);

  let holeTrailingReads = 0;
  // eslint-disable-next-line no-sparse-arrays
  const holeFirst = [,];
  Object.defineProperty(holeFirst, 1, {
    enumerable: true,
    get() {
      holeTrailingReads += 1;
      return -1;
    },
  });
  assert.throws(() => countNegativeNonMultiplesOfFiftyThree(holeFirst), TypeError);
  assert.equal(holeTrailingReads, 0);

  let headReads = 0;
  let tailReads = 0;
  const badMiddle = [];
  Object.defineProperty(badMiddle, 0, {
    enumerable: true,
    get() {
      headReads += 1;
      return -1;
    },
  });
  badMiddle[1] = -1.5;
  Object.defineProperty(badMiddle, 2, {
    enumerable: true,
    get() {
      tailReads += 1;
      return -2;
    },
  });
  assert.throws(() => countNegativeNonMultiplesOfFiftyThree(badMiddle), TypeError);
  assert.equal(headReads, 1);
  assert.equal(tailReads, 0);
});

test('does not mutate input arrays and works on frozen arrays', () => {
  const input = [-1, -53, 1, 0, -54];
  const snapshot = [...input];
  const descriptorsBefore = Object.getOwnPropertyDescriptors(input);

  assert.equal(countNegativeNonMultiplesOfFiftyThree(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, snapshot.length);
  assert.deepEqual(Object.getOwnPropertyDescriptors(input), descriptorsBefore);

  const frozen = Object.freeze([-1, -53, 1, 0, -54]);
  assert.equal(countNegativeNonMultiplesOfFiftyThree(frozen), 2);
  assert.deepEqual(frozen, [-1, -53, 1, 0, -54]);
});

test('preserves add, countPositiveMultiplesOfFiftyThree, countNegativeMultiplesOfFiftyThree, and countPositiveNonMultiplesOfFiftyThree behavior', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add.length, 2);
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 0), 0);

  assert.equal(typeof countPositiveMultiplesOfFiftyThree, 'function');
  assert.equal(countPositiveMultiplesOfFiftyThree.length, 1);
  assert.equal(countPositiveMultiplesOfFiftyThree([106, 106, 0, -0, -53, 2]), 2);

  assert.equal(typeof countNegativeMultiplesOfFiftyThree, 'function');
  assert.equal(countNegativeMultiplesOfFiftyThree.length, 1);
  assert.equal(countNegativeMultiplesOfFiftyThree([-106, -106, 0, -0, 53, -2]), 2);

  assert.equal(typeof countPositiveNonMultiplesOfFiftyThree, 'function');
  assert.equal(countPositiveNonMultiplesOfFiftyThree.length, 1);
  assert.equal(countPositiveNonMultiplesOfFiftyThree([1, 52, 53, 0, -0, -1, 54]), 3);
});
