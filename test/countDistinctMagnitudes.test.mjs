import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countDistinctMagnitudes } from '../src/math.mjs';

test('preserves existing add export', () => {
  assert.equal(add(2, 3), 5);
});

test('returns 0 for empty array', () => {
  assert.equal(countDistinctMagnitudes([]), 0);
});

test('handles single element arrays', () => {
  assert.equal(countDistinctMagnitudes([5]), 1);
  assert.equal(countDistinctMagnitudes([-5]), 1);
  assert.equal(countDistinctMagnitudes([0]), 1);
  assert.equal(countDistinctMagnitudes([-0]), 1);
});

test('counts distinct magnitudes for mixed signs and normalizes +0/-0', () => {
  assert.equal(countDistinctMagnitudes([-3, 3, -1, 1, 0, -0, 2]), 4);
  assert.equal(countDistinctMagnitudes([0, -0]), 1);
});

test('deduplicates identical and opposite-sign values', () => {
  assert.equal(countDistinctMagnitudes([4, 4, 4]), 1);
  assert.equal(countDistinctMagnitudes([-7, 7, -7, 7]), 1);
});

test('supports safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(
    countDistinctMagnitudes([Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]),
    1,
  );
  assert.equal(
    countDistinctMagnitudes([
      Number.MAX_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MIN_SAFE_INTEGER + 1,
      0,
    ]),
    3,
  );

  assert.throws(() => countDistinctMagnitudes([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => countDistinctMagnitudes([Number.MIN_SAFE_INTEGER - 1]), TypeError);
});

test('rejects sparse arrays with holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countDistinctMagnitudes([1, , 3]), TypeError);
  assert.throws(() => countDistinctMagnitudes(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countDistinctMagnitudes([,]), TypeError);

  const deleted = [1, 2, 3];
  delete deleted[1];
  assert.throws(() => countDistinctMagnitudes(deleted), TypeError);
});

test('rejects non-array inputs and non-safe-integer elements', () => {
  const nonArrays = [
    null,
    undefined,
    123,
    '123',
    {},
    { 0: 1, length: 1 },
    new Set([1]),
    new Int32Array([1]),
  ];
  for (const invalid of nonArrays) {
    assert.throws(() => countDistinctMagnitudes(invalid), TypeError);
  }

  const invalidElements = [1.5, NaN, Infinity, -Infinity, '1', null, undefined, true, 1n, {}];
  for (const element of invalidElements) {
    assert.throws(() => countDistinctMagnitudes([element]), TypeError);
  }
});

test('does not mutate input array', () => {
  const input = [-4, 2, -2, -0, 0, 4];
  const snapshot = [...input];
  assert.equal(countDistinctMagnitudes(input), 3);
  assert.deepEqual(input, snapshot);
  assert.equal(Object.is(input[3], -0), true);

  const frozen = Object.freeze([-2, 2, 0]);
  assert.equal(countDistinctMagnitudes(frozen), 2);
});
