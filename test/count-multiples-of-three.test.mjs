import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countMultiplesOfThree, sumMultiplesOfThree } from '../src/math.mjs';

test('countMultiplesOfThree counts positive multiples, negative multiples, and zeros', () => {
  assert.equal(countMultiplesOfThree([3, 6, 9]), 3);
  assert.equal(countMultiplesOfThree([-3, -6, -9]), 3);
  assert.equal(countMultiplesOfThree([-6, 1, 0, 2, 9, -3, 4]), 4);
  assert.equal(countMultiplesOfThree([0]), 1);
  assert.equal(countMultiplesOfThree([-0]), 1);
});

test('countMultiplesOfThree counts duplicate multiples individually', () => {
  assert.equal(countMultiplesOfThree([3, 3, -3, 0, 0, 6, 6]), 7);
  assert.equal(countMultiplesOfThree([0, -0, 0]), 3);
});

test('countMultiplesOfThree returns 0 for empty arrays and arrays with no matches', () => {
  assert.equal(Object.is(countMultiplesOfThree([]), 0), true);
  assert.equal(Object.is(countMultiplesOfThree([1, 2, -1, -2, 4, 5]), 0), true);
});

test('countMultiplesOfThree rejects sparse arrays and holes shadowed by prototypes', () => {
  assert.throws(() => countMultiplesOfThree(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countMultiplesOfThree([3, , 6]), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countMultiplesOfThree([3, 6, ,]), TypeError);

  const deletedArr = [3, 6];
  delete deletedArr[0];
  assert.throws(() => countMultiplesOfThree(deletedArr), TypeError);

  // Hole masked by Array.prototype property
  const protoSparse = [3, , 6]; // eslint-disable-line no-sparse-arrays
  Array.prototype[1] = 9;
  try {
    assert.throws(() => countMultiplesOfThree(protoSparse), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  // Hole masked by custom prototype
  const customProto = Object.create(Array.prototype, {
    1: { value: 9, configurable: true, enumerable: true },
  });
  const customSparse = [3, , 6]; // eslint-disable-line no-sparse-arrays
  Object.setPrototypeOf(customSparse, customProto);
  assert.throws(() => countMultiplesOfThree(customSparse), TypeError);
});

test('countMultiplesOfThree rejects non-array inputs with TypeError', () => {
  const nonArrays = [
    null,
    undefined,
    true,
    false,
    0,
    3,
    '3',
    {},
    { 0: 3, length: 1 },
    new Int32Array([3, 6]),
    new Set([3, 6]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countMultiplesOfThree(input), TypeError);
  }
});

test('countMultiplesOfThree rejects non-numbers, decimals, non-finite numbers, and late invalid elements', () => {
  const invalidArrays = [
    ['3'],
    [3n],
    [null],
    [undefined],
    [true],
    [false],
    [{}],
    [[3]],
    [Symbol('3')],
    [new Number(3)],
    [3.5],
    [-3.1],
    [3, 6, 0.3],
    [Number.NaN],
    [Number.POSITIVE_INFINITY],
    [Number.NEGATIVE_INFINITY],
    [3, 6, '9'],
    [3, 6, 1.5],
    [3, 6, Number.NaN],
    [3, 6, Number.MAX_SAFE_INTEGER + 1],
  ];

  for (const input of invalidArrays) {
    assert.throws(() => countMultiplesOfThree(input), TypeError);
  }
});

test('countMultiplesOfThree handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(countMultiplesOfThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countMultiplesOfThree([Number.MAX_SAFE_INTEGER - 1]), 1);
  assert.equal(countMultiplesOfThree([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countMultiplesOfThree([Number.MIN_SAFE_INTEGER + 1]), 1);
  assert.equal(
    countMultiplesOfThree([Number.MAX_SAFE_INTEGER - 1, Number.MIN_SAFE_INTEGER + 1]),
    2,
  );

  assert.throws(() => countMultiplesOfThree([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => countMultiplesOfThree([Number.MIN_SAFE_INTEGER - 1]), TypeError);
  assert.throws(() => countMultiplesOfThree([Number.MAX_SAFE_INTEGER + 5]), TypeError);
  assert.throws(() => countMultiplesOfThree([1e20]), TypeError);
});

test('countMultiplesOfThree does not mutate input array and preserves add and sumMultiplesOfThree', () => {
  const input = [3, 4, 6, -3, 0];
  const snapshot = [...input];
  assert.equal(countMultiplesOfThree(input), 4);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([3, 4, 6, -3, 0]);
  assert.equal(countMultiplesOfThree(frozen), 4);

  assert.equal(add(2, 3), 5);
  assert.equal(sumMultiplesOfThree([3, 4, 6, -3, 0]), 6);
});
