import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countMultiplesOfThree,
  countNonMultiplesOfThree,
  sumMultiplesOfThree,
  sumNonMultiplesOfThree,
} from '../src/math.mjs';

test('countNonMultiplesOfThree counts positive and negative non-multiples while excluding zeros and multiples of 3', () => {
  assert.equal(countNonMultiplesOfThree([1, 2, 4]), 3);
  assert.equal(countNonMultiplesOfThree([-1, -2, -4]), 3);
  assert.equal(countNonMultiplesOfThree([-6, 1, 0, 2, 9, -4, 3, 5]), 4);
  assert.equal(Object.is(countNonMultiplesOfThree([0]), 0), true);
  assert.equal(Object.is(countNonMultiplesOfThree([-0]), 0), true);
});

test('countNonMultiplesOfThree counts duplicate non-multiples individually', () => {
  assert.equal(countNonMultiplesOfThree([1, 1, -2, -2, 0, 3, 4, 4]), 6);
  assert.equal(countNonMultiplesOfThree([-1, -1, -1]), 3);
});

test('countNonMultiplesOfThree returns 0 for empty arrays and arrays with only multiples of 3 or zeros', () => {
  assert.equal(Object.is(countNonMultiplesOfThree([]), 0), true);
  assert.equal(Object.is(countNonMultiplesOfThree([0, -0, 3, -3, 6, -9]), 0), true);
});

test('countNonMultiplesOfThree rejects sparse arrays and holes shadowed by prototypes', () => {
  assert.throws(() => countNonMultiplesOfThree(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNonMultiplesOfThree([1, , 2]), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNonMultiplesOfThree([1, 2, ,]), TypeError);

  const deletedArr = [1, 2];
  delete deletedArr[0];
  assert.throws(() => countNonMultiplesOfThree(deletedArr), TypeError);

  // Hole masked by Array.prototype property
  const protoSparse = [1, , 2]; // eslint-disable-line no-sparse-arrays
  Array.prototype[1] = 4;
  try {
    assert.throws(() => countNonMultiplesOfThree(protoSparse), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  // Hole masked by custom prototype
  const customProto = Object.create(Array.prototype, {
    1: { value: 4, configurable: true, enumerable: true },
  });
  const customSparse = [1, , 2]; // eslint-disable-line no-sparse-arrays
  Object.setPrototypeOf(customSparse, customProto);
  assert.throws(() => countNonMultiplesOfThree(customSparse), TypeError);
});

test('countNonMultiplesOfThree rejects non-array inputs with TypeError', () => {
  const nonArrays = [
    null,
    undefined,
    true,
    false,
    0,
    1,
    '1',
    {},
    { 0: 1, length: 1 },
    new Int32Array([1, 2]),
    new Set([1, 2]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNonMultiplesOfThree(input), TypeError);
  }
});

test('countNonMultiplesOfThree rejects non-numbers, decimals, non-finite numbers, and late invalid elements', () => {
  const invalidArrays = [
    ['1'],
    [1n],
    [null],
    [undefined],
    [true],
    [false],
    [{}],
    [[1]],
    [Symbol('1')],
    [new Number(1)],
    [1.5],
    [-2.1],
    [1, 2, 0.5],
    [Number.NaN],
    [Number.POSITIVE_INFINITY],
    [Number.NEGATIVE_INFINITY],
    [1, 2, '4'],
    [1, 2, 1.5],
    [1, 2, Number.NaN],
    [1, 2, Number.MAX_SAFE_INTEGER + 1],
  ];

  for (const input of invalidArrays) {
    assert.throws(() => countNonMultiplesOfThree(input), TypeError);
  }
});

test('countNonMultiplesOfThree handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(countNonMultiplesOfThree([Number.MAX_SAFE_INTEGER]), 1);
  assert.equal(countNonMultiplesOfThree([Number.MAX_SAFE_INTEGER - 1]), 0);
  assert.equal(countNonMultiplesOfThree([Number.MIN_SAFE_INTEGER]), 1);
  assert.equal(countNonMultiplesOfThree([Number.MIN_SAFE_INTEGER + 1]), 0);
  assert.equal(
    countNonMultiplesOfThree([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]),
    2,
  );

  assert.throws(() => countNonMultiplesOfThree([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => countNonMultiplesOfThree([Number.MIN_SAFE_INTEGER - 1]), TypeError);
  assert.throws(() => countNonMultiplesOfThree([Number.MAX_SAFE_INTEGER + 5]), TypeError);
  assert.throws(() => countNonMultiplesOfThree([1e20]), TypeError);
});

test('countNonMultiplesOfThree does not mutate input array and preserves existing exports', () => {
  const input = [1, 3, -2, 0, 6, 4];
  const snapshot = [...input];
  assert.equal(countNonMultiplesOfThree(input), 3);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([1, 3, -2, 0, 6, 4]);
  assert.equal(countNonMultiplesOfThree(frozen), 3);

  assert.equal(add(2, 3), 5);
  assert.equal(sumMultiplesOfThree([1, 3, -2, 0, 6, 4]), 9);
  assert.equal(countMultiplesOfThree([1, 3, -2, 0, 6, 4]), 3);
  assert.equal(sumNonMultiplesOfThree([1, 3, -2, 0, 6, 4]), 3);
});
