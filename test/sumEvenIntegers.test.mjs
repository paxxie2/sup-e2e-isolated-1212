import assert from 'node:assert/strict';
import test from 'node:test';
import { add, sumEvenIntegers } from '../src/math.mjs';

test('sums positive and negative even integers and ignores odds', () => {
  assert.equal(sumEvenIntegers([2, 4, 6]), 12);
  assert.equal(sumEvenIntegers([-2, -4, -6]), -12);
  assert.equal(sumEvenIntegers([2, -4, 6, -8]), -4);
  assert.equal(sumEvenIntegers([1, 2, -3, -4, 5, 6]), 4);
});

test('treats zero and negative zero as even integers', () => {
  assert.equal(sumEvenIntegers([0]), 0);
  const negZeroResult = sumEvenIntegers([-0]);
  assert.equal(Object.is(negZeroResult, 0), true);
  assert.equal(sumEvenIntegers([0, 2, -0, -4]), -2);
});

test('counts duplicate values each time', () => {
  assert.equal(sumEvenIntegers([2, 2, -4, -4, 2, 0, 0]), -2);
});

test('returns 0 for empty array or array with no even integers', () => {
  assert.equal(sumEvenIntegers([]), 0);
  assert.equal(sumEvenIntegers([1, -1, 3, -5, 99]), 0);
});

test('throws TypeError for non-array inputs', () => {
  const nonArrays = [
    null,
    undefined,
    0,
    42,
    '2',
    true,
    {},
    { 0: 2, length: 1 },
    new Set([2, 4]),
    new Int32Array([2, 4]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => sumEvenIntegers(input), TypeError);
  }
});

test('throws TypeError for sparse arrays', () => {
  // eslint-disable-next-line no-sparse-arrays
  const literalSparse = [2, , 4];
  const emptySlots = new Array(3);
  const deletedSlot = [2, 4, 6];
  delete deletedSlot[1];

  for (const sparse of [literalSparse, emptySlots, deletedSlot]) {
    assert.throws(() => sumEvenIntegers(sparse), TypeError);
  }

  Array.prototype[1] = 8;
  try {
    assert.throws(() => sumEvenIntegers([2, , 4]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('throws TypeError for decimals, non-finite values, and non-number elements', () => {
  const invalidArrays = [
    [1.5],
    [2, -2.5],
    [0.1],
    [Number.NaN],
    [Number.POSITIVE_INFINITY],
    [Number.NEGATIVE_INFINITY],
    [2, Number.POSITIVE_INFINITY],
    ['2'],
    [true],
    [false],
    [null],
    [undefined],
    [2n],
    [{}],
    [[]],
    [new Number(2)],
    [2, '4'],
  ];

  for (const input of invalidArrays) {
    assert.throws(() => sumEvenIntegers(input), TypeError);
  }
});

test('handles safe integer boundaries and original-order number summation', () => {
  assert.equal(sumEvenIntegers([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(
    sumEvenIntegers([Number.MAX_SAFE_INTEGER - 1, Number.MIN_SAFE_INTEGER + 1]),
    0,
  );
  assert.equal(sumEvenIntegers([Number.MAX_SAFE_INTEGER - 1]), Number.MAX_SAFE_INTEGER - 1);
  assert.equal(sumEvenIntegers([Number.MIN_SAFE_INTEGER + 1]), Number.MIN_SAFE_INTEGER + 1);

  assert.equal(
    sumEvenIntegers([Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER - 1, 4, 2, 2]),
    2 ** 54,
  );
  assert.equal(
    sumEvenIntegers([2, 2, 4, Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER - 1]),
    2 ** 54 + 4,
  );

  for (const outOfRange of [
    [Number.MAX_SAFE_INTEGER + 1],
    [Number.MIN_SAFE_INTEGER - 1],
    [2, Number.MAX_SAFE_INTEGER + 1],
    [1e20],
    [-1e20],
  ]) {
    assert.throws(() => sumEvenIntegers(outOfRange), TypeError);
  }
});

test('validates all elements before returning and does not mutate input', () => {
  assert.throws(() => sumEvenIntegers([2, 4, 6, 'bad']), TypeError);

  const input = [2, -4, 3, 0, 2];
  assert.equal(sumEvenIntegers(input), 0);
  assert.deepEqual(input, [2, -4, 3, 0, 2]);

  const frozen = Object.freeze([2, -4, 3, 0]);
  assert.equal(sumEvenIntegers(frozen), -2);
});

test('preserves add export', () => {
  assert.equal(add(2, 3), 5);
});
