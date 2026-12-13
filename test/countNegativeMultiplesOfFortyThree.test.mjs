import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfFortyThree,
  countPositiveMultiplesOfFortyThree,
} from '../src/math.mjs';

test('counts negative multiples of 43, handles duplicates, zero, positive, and empty arrays', () => {
  assert.equal(countNegativeMultiplesOfFortyThree([-86, -86, 0, -0, 43, -2]), 2);
  assert.equal(countNegativeMultiplesOfFortyThree([]), 0);
  assert.equal(countNegativeMultiplesOfFortyThree([-43, -43, -43]), 3);
  assert.equal(countNegativeMultiplesOfFortyThree([0, -0, 43, 86, 1, -1, -42, -44, -85, -87]), 0);
  assert.equal(countNegativeMultiplesOfFortyThree([-43, -86, -129, -172, -4300]), 5);
});

test('throws TypeError for non-array inputs without coercion', () => {
  const nonArrays = [
    null,
    undefined,
    -43,
    '-43',
    true,
    {},
    { 0: -43, length: 1 },
    new Set([-43]),
    new Int32Array([-43]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNegativeMultiplesOfFortyThree(input), TypeError);
  }
});

test('throws TypeError for sparse arrays and prototype-masked holes without reading prototype', () => {
  assert.throws(() => countNegativeMultiplesOfFortyThree([-43, , -86]), TypeError);
  assert.throws(() => countNegativeMultiplesOfFortyThree(new Array(2)), TypeError);

  const deletedSlot = [-43, -86];
  delete deletedSlot[1];
  assert.throws(() => countNegativeMultiplesOfFortyThree(deletedSlot), TypeError);

  const masked = [];
  masked.length = 2;
  masked[0] = -43;

  let prototypeGetterCalled = false;
  const protoWithHoleMask = Object.create(Array.prototype, {
    1: {
      get() {
        prototypeGetterCalled = true;
        return -43;
      },
    },
  });
  Object.setPrototypeOf(masked, protoWithHoleMask);

  assert.throws(() => countNegativeMultiplesOfFortyThree(masked), TypeError);
  assert.equal(prototypeGetterCalled, false);
});

test('throws TypeError for non-number, fractional, and non-finite elements without coercion', () => {
  const invalidElements = [
    '-43',
    true,
    false,
    null,
    undefined,
    -43n,
    Symbol('-43'),
    {},
    [-43],
    new Number(-43),
    -43.5,
    -0.1,
    43.5,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const invalid of invalidElements) {
    assert.throws(() => countNegativeMultiplesOfFortyThree([invalid]), TypeError);
  }
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  const minSafeMultiple = Number.MIN_SAFE_INTEGER - (Number.MIN_SAFE_INTEGER % 43);
  assert.equal(minSafeMultiple, -9007199254740965);

  assert.equal(countNegativeMultiplesOfFortyThree([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countNegativeMultiplesOfFortyThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countNegativeMultiplesOfFortyThree([minSafeMultiple]), 1);
  assert.equal(countNegativeMultiplesOfFortyThree([-minSafeMultiple]), 0);

  assert.throws(() => countNegativeMultiplesOfFortyThree([Number.MIN_SAFE_INTEGER - 1]), TypeError);
  assert.throws(() => countNegativeMultiplesOfFortyThree([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => countNegativeMultiplesOfFortyThree([minSafeMultiple - 43]), TypeError);
});

test('reads each own getter index once in sequential order even when getter changes value after first read', () => {
  const readOrder = [];
  const readCounts = [0, 0, 0];
  const firstReadValues = [-43, -10, -86];
  const secondReadValues = ['invalid', -86, NaN];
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

  assert.equal(countNegativeMultiplesOfFortyThree(getterArray), 2);
  assert.deepEqual(readOrder, [0, 1, 2]);
  assert.deepEqual(readCounts, [1, 1, 1]);

  const failFastCounts = [0, 0, 0];
  const failFastArray = [];
  const failFastFirstValues = [-43, '-43', -86];
  const failFastSecondValues = [0, -43, -86];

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

  assert.throws(() => countNegativeMultiplesOfFortyThree(failFastArray), TypeError);
  assert.deepEqual(failFastCounts, [1, 1, 0]);
});

test('does not mutate input arrays and supports frozen arrays', () => {
  const input = [-86, 0, 43, -5, -43];
  const snapshot = [...input];
  assert.equal(countNegativeMultiplesOfFortyThree(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, snapshot.length);

  const frozen = Object.freeze([-43, -86, 0, 43, -5]);
  assert.equal(countNegativeMultiplesOfFortyThree(frozen), 2);
});

test('preserves add and countPositiveMultiplesOfFortyThree exports and behavior', () => {
  assert.equal(add.length, 2);
  assert.equal(add(40, 3), 43);
  assert.equal(countPositiveMultiplesOfFortyThree([86, 86, 0, -0, -43, 2]), 2);
});
