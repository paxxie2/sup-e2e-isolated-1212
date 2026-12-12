import assert from 'node:assert/strict';
import test from 'node:test';
import { add, sumMultiplesOfThree } from '../src/math.mjs';

test('sumMultiplesOfThree sums positive multiples, negative multiples, and zeros', () => {
  assert.equal(sumMultiplesOfThree([3, 6, 9]), 18);
  assert.equal(sumMultiplesOfThree([-3, -6, -9]), -18);
  assert.equal(sumMultiplesOfThree([-6, 1, 0, 2, 9, -3, 4]), 0);

  const zeroResult = sumMultiplesOfThree([0]);
  assert.equal(Object.is(zeroResult, 0), true);

  const negZeroResult = sumMultiplesOfThree([-0]);
  assert.equal(Object.is(negZeroResult, 0), true);
});

test('sumMultiplesOfThree sums duplicate multiples individually', () => {
  assert.equal(sumMultiplesOfThree([3, 3, -3, 0, 0, 6, 6]), 15);
});

test('sumMultiplesOfThree returns 0 for empty arrays and arrays with no matches', () => {
  assert.equal(Object.is(sumMultiplesOfThree([]), 0), true);
  assert.equal(Object.is(sumMultiplesOfThree([1, 2, -1, -2, 4, 5]), 0), true);
});

test('sumMultiplesOfThree rejects sparse arrays and holes shadowed by prototypes', () => {
  assert.throws(() => sumMultiplesOfThree(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => sumMultiplesOfThree([3, , 6]), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => sumMultiplesOfThree([3, 6, ,]), TypeError);

  const deletedArr = [3, 6];
  delete deletedArr[0];
  assert.throws(() => sumMultiplesOfThree(deletedArr), TypeError);

  // Hole masked by Array.prototype property
  const protoSparse = [3, , 6]; // eslint-disable-line no-sparse-arrays
  Array.prototype[1] = 9;
  try {
    assert.throws(() => sumMultiplesOfThree(protoSparse), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  // Hole masked by custom prototype
  const customProto = Object.create(Array.prototype, {
    1: { value: 9, configurable: true, enumerable: true },
  });
  const customSparse = [3, , 6]; // eslint-disable-line no-sparse-arrays
  Object.setPrototypeOf(customSparse, customProto);
  assert.throws(() => sumMultiplesOfThree(customSparse), TypeError);
});

test('sumMultiplesOfThree rejects non-array inputs with TypeError', () => {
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
    assert.throws(() => sumMultiplesOfThree(input), TypeError);
  }
});

test('sumMultiplesOfThree rejects non-numbers, decimals, non-finite numbers, and late invalid elements', () => {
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
    assert.throws(() => sumMultiplesOfThree(input), TypeError);
  }
});

test('sumMultiplesOfThree handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(sumMultiplesOfThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(sumMultiplesOfThree([Number.MAX_SAFE_INTEGER - 1]), Number.MAX_SAFE_INTEGER - 1);
  assert.equal(sumMultiplesOfThree([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(sumMultiplesOfThree([Number.MIN_SAFE_INTEGER + 1]), Number.MIN_SAFE_INTEGER + 1);
  assert.equal(
    sumMultiplesOfThree([Number.MAX_SAFE_INTEGER - 1, Number.MIN_SAFE_INTEGER + 1]),
    0,
  );

  // Verify original-order JS number summation semantics
  const ordered = [Number.MAX_SAFE_INTEGER - 1, 3, -(Number.MAX_SAFE_INTEGER - 1)];
  assert.equal(sumMultiplesOfThree(ordered), 2);

  assert.throws(() => sumMultiplesOfThree([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => sumMultiplesOfThree([Number.MIN_SAFE_INTEGER - 1]), TypeError);
  assert.throws(() => sumMultiplesOfThree([Number.MAX_SAFE_INTEGER + 5]), TypeError);
  assert.throws(() => sumMultiplesOfThree([1e20]), TypeError);
});

test('sumMultiplesOfThree does not mutate input array and preserves add', () => {
  const input = [3, 4, 6, -3, 0];
  const snapshot = [...input];
  assert.equal(sumMultiplesOfThree(input), 6);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([3, 4, 6, -3, 0]);
  assert.equal(sumMultiplesOfThree(frozen), 6);

  assert.equal(add(2, 3), 5);
});
