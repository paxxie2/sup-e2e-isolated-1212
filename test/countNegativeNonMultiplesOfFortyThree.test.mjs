import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfFortyThree,
  countNegativeNonMultiplesOfFortyThree,
  countPositiveMultiplesOfFortyThree,
  countPositiveNonMultiplesOfFortyThree,
} from '../src/math.mjs';

test('counts negative non-multiples of 43, handles duplicates, zero, positives, and empty arrays', () => {
  assert.equal(countNegativeNonMultiplesOfFortyThree([-1, -1, -43, -86, 0, -0, 1, 43, -44]), 3);
  assert.equal(countNegativeNonMultiplesOfFortyThree([]), 0);
  assert.equal(countNegativeNonMultiplesOfFortyThree([-2, -2, -2]), 3);
  assert.equal(
    countNegativeNonMultiplesOfFortyThree([0, -0, -43, -86, -4300, 1, 42, 43, 86]),
    0,
  );
  assert.equal(countNegativeNonMultiplesOfFortyThree([-1, -42, -44, -85, -87]), 5);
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
    new Set([-1]),
    new Int32Array([-1]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNegativeNonMultiplesOfFortyThree(input), TypeError);
  }
});

test('throws TypeError for sparse arrays and prototype-masked holes without reading prototype', () => {
  assert.throws(() => countNegativeNonMultiplesOfFortyThree([-1, , -2]), TypeError);
  assert.throws(() => countNegativeNonMultiplesOfFortyThree(new Array(2)), TypeError);

  const deletedSlot = [-1, -2];
  delete deletedSlot[1];
  assert.throws(() => countNegativeNonMultiplesOfFortyThree(deletedSlot), TypeError);

  const masked = [];
  masked.length = 2;
  masked[0] = -1;

  let prototypeGetterCalled = false;
  const protoWithHoleMask = Object.create(Array.prototype, {
    1: {
      get() {
        prototypeGetterCalled = true;
        return -1;
      },
    },
  });
  Object.setPrototypeOf(masked, protoWithHoleMask);

  assert.throws(() => countNegativeNonMultiplesOfFortyThree(masked), TypeError);
  assert.equal(prototypeGetterCalled, false);
});

test('throws TypeError for non-number, fractional, and non-finite elements without coercion', () => {
  const invalidElements = [
    '-1',
    true,
    false,
    null,
    undefined,
    -1n,
    Symbol('-1'),
    {},
    [-1],
    new Number(-1),
    -1.5,
    -0.1,
    1.5,
    -43.5,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const invalid of invalidElements) {
    assert.throws(() => countNegativeNonMultiplesOfFortyThree([invalid]), TypeError);
  }
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  const minSafeMultiple = Number.MIN_SAFE_INTEGER - (Number.MIN_SAFE_INTEGER % 43);
  assert.equal(minSafeMultiple, -9007199254740965);

  assert.equal(countNegativeNonMultiplesOfFortyThree([Number.MIN_SAFE_INTEGER]), 1);
  assert.equal(countNegativeNonMultiplesOfFortyThree([minSafeMultiple]), 0);
  assert.equal(
    countNegativeNonMultiplesOfFortyThree([minSafeMultiple - 1, minSafeMultiple + 1]),
    2,
  );
  assert.equal(countNegativeNonMultiplesOfFortyThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countNegativeNonMultiplesOfFortyThree([-minSafeMultiple]), 0);

  assert.throws(
    () => countNegativeNonMultiplesOfFortyThree([Number.MIN_SAFE_INTEGER - 1]),
    TypeError,
  );
  assert.throws(
    () => countNegativeNonMultiplesOfFortyThree([Number.MAX_SAFE_INTEGER + 1]),
    TypeError,
  );
  assert.throws(() => countNegativeNonMultiplesOfFortyThree([minSafeMultiple - 43]), TypeError);
});

test('reads each own getter index once in sequential order even when getter changes value after first read', () => {
  const readOrder = [];
  const readCounts = [0, 0, 0];
  const firstReadValues = [-1, -43, -2];
  const secondReadValues = ['invalid', -2, NaN];
  const getterArray = [];

  for (let index = 0; index < firstReadValues.length; index += 1) {
    Object.defineProperty(getterArray, index, {
      enumerable: true,
      configurable: true,
      get() {
        readOrder.push(index);
        readCounts[index] += 1;
        return readCounts[index] === 1 ? firstReadValues[index] : secondReadValues[index];
      },
    });
  }

  assert.equal(countNegativeNonMultiplesOfFortyThree(getterArray), 2);
  assert.deepEqual(readOrder, [0, 1, 2]);
  assert.deepEqual(readCounts, [1, 1, 1]);

  const failFastCounts = [0, 0, 0];
  const failFastArray = [];
  const failFastFirstValues = [-1, '-1', -2];
  const failFastSecondValues = [0, -1, -2];

  for (let index = 0; index < failFastFirstValues.length; index += 1) {
    Object.defineProperty(failFastArray, index, {
      enumerable: true,
      configurable: true,
      get() {
        failFastCounts[index] += 1;
        return failFastCounts[index] === 1
          ? failFastFirstValues[index]
          : failFastSecondValues[index];
      },
    });
  }

  assert.throws(() => countNegativeNonMultiplesOfFortyThree(failFastArray), TypeError);
  assert.deepEqual(failFastCounts, [1, 1, 0]);
});

test('does not mutate input arrays and supports frozen arrays', () => {
  const input = [-1, 0, -43, 5, -2];
  const snapshot = [...input];
  assert.equal(countNegativeNonMultiplesOfFortyThree(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, snapshot.length);

  const frozen = Object.freeze([-1, -43, 0, 43, -5]);
  assert.equal(countNegativeNonMultiplesOfFortyThree(frozen), 2);
});

test('preserves add and prior count* exports and behavior', () => {
  assert.equal(add.length, 2);
  assert.equal(add(40, 3), 43);
  assert.equal(countPositiveMultiplesOfFortyThree([86, 86, 0, -0, -43, 2]), 2);
  assert.equal(countNegativeMultiplesOfFortyThree([-86, -86, 0, -0, 43, -2]), 2);
  assert.equal(countPositiveNonMultiplesOfFortyThree([1, 1, 43, 86, 0, -0, -1, -43, 44]), 3);
});
