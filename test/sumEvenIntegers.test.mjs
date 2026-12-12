import assert from 'node:assert/strict';
import test from 'node:test';
import { add, sumEvenIntegers } from '../src/math.mjs';

test('preserves existing add export', () => {
  assert.equal(add(2, 3), 5);
});

test('sums positive even integers and ignores positive odd integers', () => {
  assert.equal(sumEvenIntegers([1, 2, 3, 4, 5, 6]), 12);
  assert.equal(sumEvenIntegers([2, 8, 10]), 20);
});

test('sums negative even integers and mixed signs', () => {
  assert.equal(sumEvenIntegers([-1, -2, -3, -4, -5]), -6);
  assert.equal(sumEvenIntegers([-4, 1, 4, -3]), 0);
  assert.equal(sumEvenIntegers([-6, 3, 2, -1, 10]), 6);
});

test('handles zero and negative zero consistently', () => {
  assert.equal(Object.is(sumEvenIntegers([0]), 0), true);
  assert.equal(Object.is(sumEvenIntegers([-0]), 0), true);
  assert.equal(Object.is(sumEvenIntegers([0, -0, 2, -2, 0]), 0), true);
  assert.equal(Object.is(sumEvenIntegers([1, 0, 3, -0]), 0), true);
});

test('adds duplicate even integers individually', () => {
  assert.equal(sumEvenIntegers([2, 2, 2, 3, 3]), 6);
  assert.equal(sumEvenIntegers([-4, -4, 0, 0, 2, 2]), -4);
});

test('returns 0 for empty arrays and arrays with no even integers', () => {
  assert.equal(Object.is(sumEvenIntegers([]), 0), true);
  assert.equal(Object.is(sumEvenIntegers([1, 3, 5, -1, -7, 99]), 0), true);
});

test('rejects sparse arrays including prototype-shadowed holes with TypeError', () => {
  // eslint-disable-next-line no-sparse-arrays
  const middleHole = [2, , 4];
  // eslint-disable-next-line no-sparse-arrays
  const leadingHole = [, 2];
  // eslint-disable-next-line no-sparse-arrays
  const trailingHole = [2, ,];
  const emptySlots = new Array(3);
  const deletedSlot = [2, 4, 6];
  delete deletedSlot[1];

  assert.throws(() => sumEvenIntegers(middleHole), TypeError);
  assert.throws(() => sumEvenIntegers(leadingHole), TypeError);
  assert.throws(() => sumEvenIntegers(trailingHole), TypeError);
  assert.throws(() => sumEvenIntegers(emptySlots), TypeError);
  assert.throws(() => sumEvenIntegers(deletedSlot), TypeError);

  const proto = Object.create(Array.prototype);
  proto[1] = 4;
  // eslint-disable-next-line no-sparse-arrays
  const shadowedHole = [2, , 6];
  Object.setPrototypeOf(shadowedHole, proto);
  assert.equal(shadowedHole[1], 4);
  assert.equal(1 in shadowedHole, true);
  assert.throws(() => sumEvenIntegers(shadowedHole), TypeError);

  const allShadowedProto = Object.create(Array.prototype);
  allShadowedProto[0] = 2;
  allShadowedProto[1] = 4;
  const allShadowed = new Array(2);
  Object.setPrototypeOf(allShadowed, allShadowedProto);
  assert.throws(() => sumEvenIntegers(allShadowed), TypeError);
});

test('rejects non-array inputs with TypeError', () => {
  const invalidInputs = [
    null,
    undefined,
    2,
    '24',
    true,
    false,
    { 0: 2, 1: 4, length: 2 },
    new Set([2, 4]),
    new Int32Array([2, 4]),
    () => [2, 4],
  ];

  for (const input of invalidInputs) {
    assert.throws(() => sumEvenIntegers(input), TypeError);
  }
});

test('rejects non-number, decimal, and non-finite elements without coercing', () => {
  const invalidArrays = [
    ['2'],
    [2, '4'],
    [2, true],
    [false],
    [2, null],
    [2, undefined],
    [2, 4n],
    [2, new Number(4)],
    [2, { valueOf: () => 4 }],
    [2, Symbol('2')],
    [2, [4]],
    [2, 2.5],
    [-0.5],
    [0.1, 2],
    [2, Number.NaN],
    [2, Number.POSITIVE_INFINITY],
    [2, Number.NEGATIVE_INFINITY],
  ];

  for (const input of invalidArrays) {
    assert.throws(() => sumEvenIntegers(input), TypeError);
  }
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  const maxEven = Number.MAX_SAFE_INTEGER - 1;
  const minEven = Number.MIN_SAFE_INTEGER + 1;

  assert.equal(sumEvenIntegers([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(sumEvenIntegers([maxEven]), maxEven);
  assert.equal(sumEvenIntegers([minEven]), minEven);
  assert.equal(sumEvenIntegers([maxEven, minEven]), 0);

  // Verifies left-to-right JS number summation order (2^54 + 2 rounds differently from 2 + 2 + 2^54)
  const expectedOrderSum = maxEven + maxEven + 4 + 2 + 2;
  assert.equal(sumEvenIntegers([maxEven, maxEven, 4, 2, 2]), expectedOrderSum);
  assert.notEqual(expectedOrderSum, 2 + 2 + maxEven + maxEven + 4);
  assert.equal(sumEvenIntegers([2, 2, maxEven, maxEven, 4]), 2 + 2 + maxEven + maxEven + 4);

  assert.throws(() => sumEvenIntegers([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => sumEvenIntegers([Number.MIN_SAFE_INTEGER - 1]), TypeError);
  assert.throws(() => sumEvenIntegers([2, 1e20]), TypeError);
  assert.throws(() => sumEvenIntegers([2, -1e20]), TypeError);
});

test('does not mutate input array', () => {
  const input = [4, -2, 3, 0, 2, -5];
  const snapshot = [...input];

  assert.equal(sumEvenIntegers(input), 4);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([2, -4, 3, 0, 6]);
  assert.equal(sumEvenIntegers(frozen), 4);
  assert.deepEqual(frozen, [2, -4, 3, 0, 6]);

  const guarded = new Proxy([2, 3, 4], {
    set() {
      throw new Error('input must not be mutated');
    },
    defineProperty() {
      throw new Error('input must not be mutated');
    },
    deleteProperty() {
      throw new Error('input must not be mutated');
    },
    setPrototypeOf() {
      throw new Error('input must not be mutated');
    },
  });
  assert.equal(sumEvenIntegers(guarded), 6);

  const invalidInput = [2, 4, '6'];
  const invalidSnapshot = [...invalidInput];
  assert.throws(() => sumEvenIntegers(invalidInput), TypeError);
  assert.deepEqual(invalidInput, invalidSnapshot);
});
