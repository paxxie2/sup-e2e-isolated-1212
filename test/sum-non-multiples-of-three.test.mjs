import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countMultiplesOfThree,
  sumMultiplesOfThree,
  sumNonMultiplesOfThree,
} from '../src/math.mjs';

test('sumNonMultiplesOfThree sums positive and negative non-multiples while excluding zeros and multiples of 3', () => {
  assert.equal(sumNonMultiplesOfThree([1, 2, 4]), 7);
  assert.equal(sumNonMultiplesOfThree([-1, -2, -4]), -7);
  assert.equal(sumNonMultiplesOfThree([-6, 1, 0, 2, 9, -4, 3, 5]), 4);

  const zeroResult = sumNonMultiplesOfThree([0]);
  assert.equal(Object.is(zeroResult, 0), true);

  const negZeroResult = sumNonMultiplesOfThree([-0]);
  assert.equal(Object.is(negZeroResult, 0), true);
});

test('sumNonMultiplesOfThree sums duplicate non-multiples individually', () => {
  assert.equal(sumNonMultiplesOfThree([1, 1, -2, -2, 0, 3, 4, 4]), 6);
});

test('sumNonMultiplesOfThree returns 0 for empty arrays and arrays with only multiples of 3 or zeros', () => {
  assert.equal(Object.is(sumNonMultiplesOfThree([]), 0), true);
  assert.equal(Object.is(sumNonMultiplesOfThree([0, -0, 3, -3, 6, -9]), 0), true);
});

test('sumNonMultiplesOfThree rejects sparse arrays and holes shadowed by prototypes', () => {
  assert.throws(() => sumNonMultiplesOfThree(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => sumNonMultiplesOfThree([1, , 2]), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => sumNonMultiplesOfThree([1, 2, ,]), TypeError);

  const deletedArr = [1, 2];
  delete deletedArr[0];
  assert.throws(() => sumNonMultiplesOfThree(deletedArr), TypeError);

  // Hole masked by Array.prototype property
  const protoSparse = [1, , 2]; // eslint-disable-line no-sparse-arrays
  Array.prototype[1] = 4;
  try {
    assert.throws(() => sumNonMultiplesOfThree(protoSparse), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  // Hole masked by custom prototype
  const customProto = Object.create(Array.prototype, {
    1: { value: 4, configurable: true, enumerable: true },
  });
  const customSparse = [1, , 2]; // eslint-disable-line no-sparse-arrays
  Object.setPrototypeOf(customSparse, customProto);
  assert.throws(() => sumNonMultiplesOfThree(customSparse), TypeError);
});

test('sumNonMultiplesOfThree rejects non-array inputs with TypeError', () => {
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
    assert.throws(() => sumNonMultiplesOfThree(input), TypeError);
  }
});

test('sumNonMultiplesOfThree rejects non-numbers, decimals, non-finite numbers, and late invalid elements', () => {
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
    assert.throws(() => sumNonMultiplesOfThree(input), TypeError);
  }
});

test('sumNonMultiplesOfThree handles safe integer boundaries, original-order summation, and rejects unsafe integers', () => {
  assert.equal(sumNonMultiplesOfThree([Number.MAX_SAFE_INTEGER]), Number.MAX_SAFE_INTEGER);
  assert.equal(sumNonMultiplesOfThree([Number.MAX_SAFE_INTEGER - 1]), 0);
  assert.equal(sumNonMultiplesOfThree([Number.MIN_SAFE_INTEGER]), Number.MIN_SAFE_INTEGER);
  assert.equal(sumNonMultiplesOfThree([Number.MIN_SAFE_INTEGER + 1]), 0);
  assert.equal(
    sumNonMultiplesOfThree([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]),
    0,
  );

  // Verify original-order JS number summation semantics
  const ordered = [Number.MAX_SAFE_INTEGER, 2, -Number.MAX_SAFE_INTEGER];
  assert.equal(sumNonMultiplesOfThree(ordered), 1);

  assert.throws(() => sumNonMultiplesOfThree([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => sumNonMultiplesOfThree([Number.MIN_SAFE_INTEGER - 1]), TypeError);
  assert.throws(() => sumNonMultiplesOfThree([Number.MAX_SAFE_INTEGER + 5]), TypeError);
  assert.throws(() => sumNonMultiplesOfThree([1e20]), TypeError);
});

test('sumNonMultiplesOfThree does not mutate input array and preserves existing exports', () => {
  const input = [1, 3, -2, 0, 6, 4];
  const snapshot = [...input];
  assert.equal(sumNonMultiplesOfThree(input), 3);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([1, 3, -2, 0, 6, 4]);
  assert.equal(sumNonMultiplesOfThree(frozen), 3);

  assert.equal(add(2, 3), 5);
  assert.equal(sumMultiplesOfThree([1, 3, -2, 0, 6, 4]), 9);
  assert.equal(countMultiplesOfThree([1, 3, -2, 0, 6, 4]), 3);
});
