import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfFiftyThree,
  countPositiveMultiplesOfFiftyThree,
} from '../src/math.mjs';

test('counts strictly negative multiples of 53 including duplicates', () => {
  const exampleResult = countNegativeMultiplesOfFiftyThree([-106, -106, 0, -0, 53, -2]);
  assert.equal(exampleResult, 2);
  assert.equal(typeof exampleResult, 'number');

  assert.equal(countNegativeMultiplesOfFiftyThree([]), 0);
  assert.equal(countNegativeMultiplesOfFiftyThree([-53, -53, -106, -159, -530]), 5);
  assert.equal(
    countNegativeMultiplesOfFiftyThree([0, -0, 53, 106, -1, -52, -54, 1]),
    0,
  );
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  // -9007199254740991 % 53 === -1 (not a multiple); -9007199254740990 === -53 * 169947155749830
  assert.equal(countNegativeMultiplesOfFiftyThree([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countNegativeMultiplesOfFiftyThree([Number.MIN_SAFE_INTEGER + 1]), 1);
  assert.equal(countNegativeMultiplesOfFiftyThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countNegativeMultiplesOfFiftyThree([Number.MAX_SAFE_INTEGER - 1]), 0);
  assert.equal(
    countNegativeMultiplesOfFiftyThree([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MAX_SAFE_INTEGER,
    ]),
    1,
  );

  for (const unsafe of [
    Number.MIN_SAFE_INTEGER - 1,
    Number.MAX_SAFE_INTEGER + 1,
    1e20,
    -1e20,
    -53 * (Number.MAX_SAFE_INTEGER + 1),
  ]) {
    assert.throws(() => countNegativeMultiplesOfFiftyThree([unsafe]), TypeError);
  }
});

test('throws TypeError for non-array inputs without coercion', () => {
  const nonArrays = [
    null,
    undefined,
    -53,
    '-53',
    true,
    {},
    { 0: -53, length: 1 },
    new Int32Array([-53]),
    new Set([-53]),
    Object.create(Array.prototype),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNegativeMultiplesOfFiftyThree(input), TypeError);
  }
});

test('throws TypeError for sparse holes including prototype-shadowed holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNegativeMultiplesOfFiftyThree([-53, , -106]), TypeError);
  assert.throws(() => countNegativeMultiplesOfFiftyThree(new Array(1)), TypeError);

  const deletedHole = [-53, -106];
  delete deletedHole[1];
  assert.throws(() => countNegativeMultiplesOfFiftyThree(deletedHole), TypeError);

  Object.defineProperty(Array.prototype, 1, {
    value: -53,
    configurable: true,
    writable: true,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countNegativeMultiplesOfFiftyThree([-53, , -106]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('throws TypeError for non-numbers, floats, and non-finite numbers without coercion', () => {
  const invalidElements = [
    '-53',
    -53n,
    true,
    false,
    null,
    undefined,
    Symbol('-53'),
    { valueOf: () => -53 },
    new Number(-53),
    [-53],
    -53.5,
    -0.5,
    53.1,
    -1.1,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countNegativeMultiplesOfFiftyThree([element]), TypeError);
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
      return reads0 === 1 ? -53 : 'not-a-number';
    },
  });
  Object.defineProperty(arr, 1, {
    enumerable: true,
    get() {
      reads1 += 1;
      return reads1 === 1 ? -106 : 53;
    },
  });
  Object.defineProperty(arr, 2, {
    enumerable: true,
    get() {
      reads2 += 1;
      return reads2 === 1 ? 53 : -53;
    },
  });

  assert.equal(countNegativeMultiplesOfFiftyThree(arr), 2);
  assert.equal(reads0, 1);
  assert.equal(reads1, 1);
  assert.equal(reads2, 1);

  let trailingReads = 0;
  const badFirst = ['bad'];
  Object.defineProperty(badFirst, 1, {
    enumerable: true,
    get() {
      trailingReads += 1;
      return -53;
    },
  });
  assert.throws(() => countNegativeMultiplesOfFiftyThree(badFirst), TypeError);
  assert.equal(trailingReads, 0);

  let holeTrailingReads = 0;
  // eslint-disable-next-line no-sparse-arrays
  const holeFirst = [,];
  Object.defineProperty(holeFirst, 1, {
    enumerable: true,
    get() {
      holeTrailingReads += 1;
      return -53;
    },
  });
  assert.throws(() => countNegativeMultiplesOfFiftyThree(holeFirst), TypeError);
  assert.equal(holeTrailingReads, 0);

  let headReads = 0;
  let tailReads = 0;
  const badMiddle = [];
  Object.defineProperty(badMiddle, 0, {
    enumerable: true,
    get() {
      headReads += 1;
      return -53;
    },
  });
  badMiddle[1] = -53.5;
  Object.defineProperty(badMiddle, 2, {
    enumerable: true,
    get() {
      tailReads += 1;
      return -106;
    },
  });
  assert.throws(() => countNegativeMultiplesOfFiftyThree(badMiddle), TypeError);
  assert.equal(headReads, 1);
  assert.equal(tailReads, 0);
});

test('does not mutate input arrays and works on frozen arrays', () => {
  const input = [-53, -106, 53, 0, -2];
  const snapshot = [...input];
  const descriptorsBefore = Object.getOwnPropertyDescriptors(input);

  assert.equal(countNegativeMultiplesOfFiftyThree(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, snapshot.length);
  assert.deepEqual(Object.getOwnPropertyDescriptors(input), descriptorsBefore);

  const frozen = Object.freeze([-53, -106, 53, 0, -2]);
  assert.equal(countNegativeMultiplesOfFiftyThree(frozen), 2);
  assert.deepEqual(frozen, [-53, -106, 53, 0, -2]);
});

test('preserves add and countPositiveMultiplesOfFiftyThree behavior', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 0), 0);

  assert.equal(typeof countPositiveMultiplesOfFiftyThree, 'function');
  assert.equal(countPositiveMultiplesOfFiftyThree([106, 106, 0, -0, -53, 2]), 2);
});
