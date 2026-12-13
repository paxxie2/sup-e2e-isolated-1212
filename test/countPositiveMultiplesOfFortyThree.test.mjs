import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveMultiplesOfFortyThree } from '../src/math.mjs';

test('counts positive multiples of 43, handles duplicates, zero, negative, and empty arrays', () => {
  assert.equal(countPositiveMultiplesOfFortyThree([86, 86, 0, -0, -43, 2]), 2);
  assert.equal(countPositiveMultiplesOfFortyThree([]), 0);
  assert.equal(countPositiveMultiplesOfFortyThree([43, 43, 43]), 3);
  assert.equal(countPositiveMultiplesOfFortyThree([0, -0, -43, -86, -1, 1, 42, 44, 85, 87]), 0);
  assert.equal(countPositiveMultiplesOfFortyThree([43, 86, 129, 172, 4300]), 5);
});

test('throws TypeError for non-array inputs without coercion', () => {
  const nonArrays = [
    null,
    undefined,
    43,
    '43',
    true,
    {},
    { 0: 43, length: 1 },
    new Set([43]),
    new Int32Array([43]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countPositiveMultiplesOfFortyThree(input), TypeError);
  }
});

test('throws TypeError for sparse arrays and prototype-masked holes without reading prototype', () => {
  assert.throws(() => countPositiveMultiplesOfFortyThree([43, , 86]), TypeError);
  assert.throws(() => countPositiveMultiplesOfFortyThree(new Array(2)), TypeError);

  const deletedSlot = [43, 86];
  delete deletedSlot[1];
  assert.throws(() => countPositiveMultiplesOfFortyThree(deletedSlot), TypeError);

  const masked = [];
  masked.length = 2;
  masked[0] = 43;

  let prototypeGetterCalled = false;
  const protoWithHoleMask = Object.create(Array.prototype, {
    1: {
      get() {
        prototypeGetterCalled = true;
        return 43;
      },
    },
  });
  Object.setPrototypeOf(masked, protoWithHoleMask);

  assert.throws(() => countPositiveMultiplesOfFortyThree(masked), TypeError);
  assert.equal(prototypeGetterCalled, false);
});

test('throws TypeError for non-number, fractional, and non-finite elements without coercion', () => {
  const invalidElements = [
    '43',
    true,
    false,
    null,
    undefined,
    43n,
    Symbol('43'),
    {},
    [43],
    new Number(43),
    43.5,
    0.1,
    -43.5,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const invalid of invalidElements) {
    assert.throws(() => countPositiveMultiplesOfFortyThree([invalid]), TypeError);
  }
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  const maxSafeMultiple = Number.MAX_SAFE_INTEGER - (Number.MAX_SAFE_INTEGER % 43);
  assert.equal(maxSafeMultiple, 9007199254740965);

  assert.equal(countPositiveMultiplesOfFortyThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countPositiveMultiplesOfFortyThree([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countPositiveMultiplesOfFortyThree([maxSafeMultiple]), 1);
  assert.equal(countPositiveMultiplesOfFortyThree([-maxSafeMultiple]), 0);

  assert.throws(() => countPositiveMultiplesOfFortyThree([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => countPositiveMultiplesOfFortyThree([Number.MIN_SAFE_INTEGER - 1]), TypeError);
  assert.throws(() => countPositiveMultiplesOfFortyThree([maxSafeMultiple + 43]), TypeError);
});

test('reads each own getter index once in sequential order and reuses the single read value', () => {
  const readOrder = [];
  const readCounts = [0, 0, 0];
  const valuesOnFirstRead = [43, 10, 86];
  const getterArray = [];

  for (let index = 0; index < valuesOnFirstRead.length; index += 1) {
    Object.defineProperty(getterArray, index, {
      enumerable: true,
      configurable: true,
      get() {
        readOrder.push(index);
        readCounts[index] += 1;
        if (readCounts[index] > 1) {
          throw new Error(`Index ${index} read more than once`);
        }
        return valuesOnFirstRead[index];
      },
    });
  }

  assert.equal(countPositiveMultiplesOfFortyThree(getterArray), 2);
  assert.deepEqual(readOrder, [0, 1, 2]);
  assert.deepEqual(readCounts, [1, 1, 1]);

  const failFastCounts = [0, 0, 0];
  const failFastArray = [];
  const failFastValues = [43, '43', 86];

  for (let index = 0; index < failFastValues.length; index += 1) {
    Object.defineProperty(failFastArray, index, {
      enumerable: true,
      configurable: true,
      get() {
        failFastCounts[index] += 1;
        return failFastValues[index];
      },
    });
  }

  assert.throws(() => countPositiveMultiplesOfFortyThree(failFastArray), TypeError);
  assert.deepEqual(failFastCounts, [1, 1, 0]);
});

test('does not mutate input arrays and supports frozen arrays', () => {
  const input = [86, 0, -43, 5, 43];
  const snapshot = [...input];
  assert.equal(countPositiveMultiplesOfFortyThree(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, snapshot.length);

  const frozen = Object.freeze([43, 86, 0, -43, 5]);
  assert.equal(countPositiveMultiplesOfFortyThree(frozen), 2);
});

test('preserves add export name, signature, and behavior', () => {
  assert.equal(add.length, 2);
  assert.equal(add(40, 3), 43);
});
