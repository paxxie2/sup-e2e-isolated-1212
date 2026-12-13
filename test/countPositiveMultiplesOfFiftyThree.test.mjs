import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveMultiplesOfFiftyThree } from '../src/math.mjs';

test('counts strictly positive multiples of 53 including duplicates', () => {
  const exampleResult = countPositiveMultiplesOfFiftyThree([106, 106, 0, -0, -53, 2]);
  assert.equal(exampleResult, 2);
  assert.equal(typeof exampleResult, 'number');

  assert.equal(countPositiveMultiplesOfFiftyThree([]), 0);
  assert.equal(countPositiveMultiplesOfFiftyThree([53, 53, 106, 159, 530]), 5);
  assert.equal(
    countPositiveMultiplesOfFiftyThree([0, -0, -53, -106, 1, 52, 54, -1]),
    0,
  );
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  // 9007199254740991 % 53 === 1 (not a multiple); 9007199254740990 === 53 * 169947155749830
  assert.equal(countPositiveMultiplesOfFiftyThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countPositiveMultiplesOfFiftyThree([Number.MAX_SAFE_INTEGER - 1]), 1);
  assert.equal(countPositiveMultiplesOfFiftyThree([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countPositiveMultiplesOfFiftyThree([Number.MIN_SAFE_INTEGER + 1]), 0);
  assert.equal(
    countPositiveMultiplesOfFiftyThree([
      Number.MAX_SAFE_INTEGER - 1,
      Number.MAX_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
    ]),
    1,
  );

  for (const unsafe of [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MIN_SAFE_INTEGER - 1,
    1e20,
    -1e20,
    53 * (Number.MAX_SAFE_INTEGER + 1),
  ]) {
    assert.throws(() => countPositiveMultiplesOfFiftyThree([unsafe]), TypeError);
  }
});

test('throws TypeError for non-array inputs without coercion', () => {
  const nonArrays = [
    null,
    undefined,
    53,
    '53',
    true,
    {},
    { 0: 53, length: 1 },
    new Int32Array([53]),
    new Set([53]),
    Object.create(Array.prototype),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countPositiveMultiplesOfFiftyThree(input), TypeError);
  }
});

test('throws TypeError for sparse holes including prototype-shadowed holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfFiftyThree([53, , 106]), TypeError);
  assert.throws(() => countPositiveMultiplesOfFiftyThree(new Array(1)), TypeError);

  const deletedHole = [53, 106];
  delete deletedHole[1];
  assert.throws(() => countPositiveMultiplesOfFiftyThree(deletedHole), TypeError);

  Object.defineProperty(Array.prototype, 1, {
    value: 53,
    configurable: true,
    writable: true,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countPositiveMultiplesOfFiftyThree([53, , 106]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('throws TypeError for non-numbers, floats, and non-finite numbers without coercion', () => {
  const invalidElements = [
    '53',
    53n,
    true,
    false,
    null,
    undefined,
    Symbol('53'),
    { valueOf: () => 53 },
    new Number(53),
    [53],
    53.5,
    0.5,
    -53.1,
    1.1,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countPositiveMultiplesOfFiftyThree([element]), TypeError);
  }
});

test('reads each own index getter strictly once and validates sequentially', () => {
  let reads0 = 0;
  let reads1 = 0;
  const arr = [];
  Object.defineProperty(arr, 0, {
    enumerable: true,
    get() {
      reads0 += 1;
      return reads0 === 1 ? 53 : 'not-a-number';
    },
  });
  Object.defineProperty(arr, 1, {
    enumerable: true,
    get() {
      reads1 += 1;
      return reads1 === 1 ? 106 : 1;
    },
  });

  assert.equal(countPositiveMultiplesOfFiftyThree(arr), 2);
  assert.equal(reads0, 1);
  assert.equal(reads1, 1);

  let trailingReads = 0;
  const badFirst = ['bad'];
  Object.defineProperty(badFirst, 1, {
    enumerable: true,
    get() {
      trailingReads += 1;
      return 53;
    },
  });
  assert.throws(() => countPositiveMultiplesOfFiftyThree(badFirst), TypeError);
  assert.equal(trailingReads, 0);

  let holeTrailingReads = 0;
  // eslint-disable-next-line no-sparse-arrays
  const holeFirst = [,];
  Object.defineProperty(holeFirst, 1, {
    enumerable: true,
    get() {
      holeTrailingReads += 1;
      return 53;
    },
  });
  assert.throws(() => countPositiveMultiplesOfFiftyThree(holeFirst), TypeError);
  assert.equal(holeTrailingReads, 0);

  let headReads = 0;
  let tailReads = 0;
  const badMiddle = [];
  Object.defineProperty(badMiddle, 0, {
    enumerable: true,
    get() {
      headReads += 1;
      return 53;
    },
  });
  badMiddle[1] = 53.5;
  Object.defineProperty(badMiddle, 2, {
    enumerable: true,
    get() {
      tailReads += 1;
      return 106;
    },
  });
  assert.throws(() => countPositiveMultiplesOfFiftyThree(badMiddle), TypeError);
  assert.equal(headReads, 1);
  assert.equal(tailReads, 0);
});

test('does not mutate input arrays and works on frozen arrays', () => {
  const input = [53, 106, -53, 0, 2];
  const snapshot = [...input];
  const descriptorsBefore = Object.getOwnPropertyDescriptors(input);

  assert.equal(countPositiveMultiplesOfFiftyThree(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, snapshot.length);
  assert.deepEqual(Object.getOwnPropertyDescriptors(input), descriptorsBefore);

  const frozen = Object.freeze([53, 106, -53, 0, 2]);
  assert.equal(countPositiveMultiplesOfFiftyThree(frozen), 2);
  assert.deepEqual(frozen, [53, 106, -53, 0, 2]);
});

test('preserves add export signature and behavior', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 0), 0);
});
