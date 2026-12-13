import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countDistinctSquares } from '../src/math.mjs';

test('existing add export remains intact', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});

test('countDistinctSquares returns 0 for an empty array', () => {
  assert.equal(countDistinctSquares([]), 0);
});

test('countDistinctSquares handles single-element arrays', () => {
  assert.equal(countDistinctSquares([0]), 1);
  assert.equal(countDistinctSquares([-0]), 1);
  assert.equal(countDistinctSquares([-7]), 1);
  assert.equal(countDistinctSquares([7]), 1);
});

test('countDistinctSquares treats positive/negative pairs and -0/+0 as identical squares', () => {
  assert.equal(countDistinctSquares([-3, -1, 0, 1, 2, 3]), 4);
  assert.equal(countDistinctSquares([-2, 2, -1, 1]), 2);
  assert.equal(countDistinctSquares([-0, 0]), 1);
  assert.equal(countDistinctSquares([-0, 0, -5, 5]), 2);
});

test('countDistinctSquares deduplicates identical values', () => {
  assert.equal(countDistinctSquares([3, 3, -3, 3]), 1);
  assert.equal(countDistinctSquares([4, -4, 4, 5, -5, 5]), 2);
});

test('countDistinctSquares throws TypeError on sparse arrays', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countDistinctSquares([1, , 3]), TypeError);
  assert.throws(() => countDistinctSquares(new Array(2)), TypeError);

  const deletedSlot = [1, 2, 3];
  delete deletedSlot[1];
  assert.throws(() => countDistinctSquares(deletedSlot), TypeError);

  const extendedLength = [1];
  extendedLength.length = 2;
  assert.throws(() => countDistinctSquares(extendedLength), TypeError);
});

test('countDistinctSquares throws TypeError on non-array and non-safe-integer inputs', () => {
  const invalidInputs = [
    null,
    undefined,
    '123',
    42,
    { 0: 1, length: 1 },
    new Set([1, 2]),
    new Int32Array([1, 2]),
    [1.5],
    [-0.1],
    [Number.NaN],
    [Number.POSITIVE_INFINITY],
    [Number.NEGATIVE_INFINITY],
    ['1'],
    [1n],
    [null],
    [undefined],
    [true],
    [{}],
  ];

  for (const input of invalidInputs) {
    assert.throws(() => countDistinctSquares(input), TypeError);
  }
});

test('countDistinctSquares handles safe integer boundaries without precision loss', () => {
  assert.equal(
    countDistinctSquares([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]),
    1,
  );
  assert.equal(
    countDistinctSquares([
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
    ]),
    2,
  );

  assert.throws(() => countDistinctSquares([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => countDistinctSquares([Number.MIN_SAFE_INTEGER - 1]), TypeError);
});

test('countDistinctSquares does not mutate the input array', () => {
  const input = [-3, 2, -2, 0, 3];
  assert.equal(countDistinctSquares(input), 3);
  assert.deepEqual(input, [-3, 2, -2, 0, 3]);

  const frozen = Object.freeze([-3, 2, -2, 0, 3]);
  assert.equal(countDistinctSquares(frozen), 3);
});
