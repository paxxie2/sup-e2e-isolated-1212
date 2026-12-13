import assert from 'node:assert/strict';
import test from 'node:test';
import { add, integerRange } from '../src/math.mjs';

test('existing add export remains intact', () => {
  assert.equal(add(2, 3), 5);
});

test('integerRange handles mixed positive, negative, and zero values', () => {
  assert.equal(integerRange([-10, 0, 5, -2]), 15);
  assert.equal(integerRange([-5, -1]), 4);
  assert.equal(integerRange([2, 10, 4]), 8);
});

test('integerRange returns 0 for single-element arrays', () => {
  assert.equal(integerRange([42]), 0);
  assert.equal(integerRange([-7]), 0);
  assert.equal(integerRange([0]), 0);
  assert.equal(Object.is(integerRange([-0]), 0), true);
});

test('integerRange returns 0 for arrays with identical values', () => {
  assert.equal(integerRange([3, 3, 3]), 0);
  assert.equal(integerRange([-5, -5]), 0);
});

test('integerRange throws TypeError for sparse arrays', () => {
  const deleted = [1, 2, 3];
  delete deleted[1];

  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => integerRange([1, , 3]), TypeError);
  assert.throws(() => integerRange(new Array(2)), TypeError);
  assert.throws(() => integerRange(deleted), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => integerRange([1, 2, ,]), TypeError);
});

test('integerRange throws TypeError for invalid inputs and non-safe integers', () => {
  const nonArrays = [
    null,
    undefined,
    {},
    '123',
    123,
    true,
    new Set([1, 2]),
    { 0: 1, length: 1 },
    new Int32Array([1, 2]),
  ];
  for (const input of nonArrays) {
    assert.throws(() => integerRange(input), TypeError);
  }

  assert.throws(() => integerRange([]), TypeError);

  const invalidElements = [
    [1.5],
    [NaN],
    [Infinity],
    [-Infinity],
    [Number.MAX_SAFE_INTEGER + 1],
    [Number.MIN_SAFE_INTEGER - 1],
    ['1'],
    [1n],
    [null],
    [undefined],
    [true],
    [{}],
  ];
  for (const input of invalidElements) {
    assert.throws(() => integerRange(input), TypeError);
  }

  assert.throws(
    () => integerRange([Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 'bad']),
    TypeError,
  );
});

test('integerRange enforces safe integer range bounds and throws RangeError on overflow', () => {
  assert.equal(integerRange([0, Number.MAX_SAFE_INTEGER]), Number.MAX_SAFE_INTEGER);
  assert.equal(integerRange([Number.MIN_SAFE_INTEGER, 0]), Number.MAX_SAFE_INTEGER);
  assert.equal(integerRange([-1, Number.MAX_SAFE_INTEGER - 1]), Number.MAX_SAFE_INTEGER);

  assert.throws(() => integerRange([-1, Number.MAX_SAFE_INTEGER]), RangeError);
  assert.throws(() => integerRange([Number.MIN_SAFE_INTEGER, 1]), RangeError);
  assert.throws(() => integerRange([Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]), RangeError);
});

test('integerRange does not mutate input array', () => {
  const input = [5, -2, 10, 1];
  assert.equal(integerRange(input), 12);
  assert.deepEqual(input, [5, -2, 10, 1]);

  const frozen = Object.freeze([5, -2, 10, 1]);
  assert.equal(integerRange(frozen), 12);
});
