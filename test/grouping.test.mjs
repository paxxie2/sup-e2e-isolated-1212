import assert from 'node:assert/strict';
import test from 'node:test';
import { groupIntegers } from '../src/grouping.mjs';

test('groupIntegers groups exact multiples and shorter trailing groups in original order', () => {
  assert.deepEqual(groupIntegers([1, 2, 3, 4], 2), [
    [1, 2],
    [3, 4],
  ]);
  assert.deepEqual(groupIntegers([1, 2, 3, 4, 5], 2), [
    [1, 2],
    [3, 4],
    [5],
  ]);
});

test('groupIntegers handles boundary sizes and boundary safe integers', () => {
  assert.deepEqual(groupIntegers([10, 20, 30], 1), [[10], [20], [30]]);
  assert.deepEqual(groupIntegers([10, 20, 30], 3), [[10, 20, 30]]);
  assert.deepEqual(groupIntegers([10, 20, 30], 5), [[10, 20, 30]]);
  assert.deepEqual(
    groupIntegers([10, 20, 30], Number.MAX_SAFE_INTEGER),
    [[10, 20, 30]],
  );

  const edgeValues = [
    Number.MIN_SAFE_INTEGER,
    -5,
    0,
    0,
    7,
    Number.MAX_SAFE_INTEGER,
  ];
  assert.deepEqual(groupIntegers(edgeValues, 4), [
    [Number.MIN_SAFE_INTEGER, -5, 0, 0],
    [7, Number.MAX_SAFE_INTEGER],
  ]);
});

test('groupIntegers returns an empty array for empty input with valid size', () => {
  assert.deepEqual(groupIntegers([], 1), []);
  assert.deepEqual(groupIntegers([], 3), []);
  assert.deepEqual(groupIntegers([], Number.MAX_SAFE_INTEGER), []);
});

test('groupIntegers does not mutate input and returns independent subarrays', () => {
  const input = [4, 2, 9, 1, 5];
  const snapshot = [...input];
  const grouped = groupIntegers(input, 2);

  assert.deepEqual(input, snapshot);
  grouped[0][0] = 999;
  grouped.push([42]);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([1, 2, 3, 4, 5]);
  assert.deepEqual(groupIntegers(frozen, 3), [
    [1, 2, 3],
    [4, 5],
  ]);
});

test('groupIntegers throws TypeError for non-array values', () => {
  const nonArrays = [
    null,
    undefined,
    123,
    '123',
    true,
    {},
    { 0: 1, length: 1 },
    new Set([1, 2]),
    new Int32Array([1, 2]),
  ];

  for (const invalid of nonArrays) {
    assert.throws(() => groupIntegers(invalid, 2), TypeError);
  }
  assert.throws(() => groupIntegers(), TypeError);
});

test('groupIntegers throws TypeError for sparse arrays', () => {
  // eslint-disable-next-line no-sparse-arrays
  const holeMiddle = [1, , 3];
  // eslint-disable-next-line no-sparse-arrays
  const holeEnd = [1, 2, ,];
  const deletedElement = [1, 2, 3];
  delete deletedElement[1];

  for (const sparse of [holeMiddle, holeEnd, new Array(2), deletedElement]) {
    assert.throws(() => groupIntegers(sparse, 2), TypeError);
  }
});

test('groupIntegers throws TypeError for non-safe-integer elements', () => {
  const invalidElements = [
    1.5,
    -2.25,
    NaN,
    Infinity,
    -Infinity,
    Number.MAX_SAFE_INTEGER + 1,
    Number.MIN_SAFE_INTEGER - 1,
    '1',
    1n,
    null,
    undefined,
    true,
    {},
    new Number(1),
  ];

  for (const bad of invalidElements) {
    assert.throws(() => groupIntegers([bad], 1), TypeError);
  }

  assert.throws(() => groupIntegers([1, 2, '3'], 2), TypeError);
});

test('groupIntegers throws TypeError for invalid size even when values is empty', () => {
  const invalidSizes = [
    0,
    -0,
    -1,
    1.5,
    NaN,
    Infinity,
    -Infinity,
    Number.MAX_SAFE_INTEGER + 1,
    '2',
    null,
    undefined,
    true,
    2n,
    {},
    new Number(2),
  ];

  for (const badSize of invalidSizes) {
    assert.throws(() => groupIntegers([1, 2, 3], badSize), TypeError);
    assert.throws(() => groupIntegers([], badSize), TypeError);
  }

  assert.throws(() => groupIntegers([1, 2]), TypeError);
  assert.throws(() => groupIntegers([]), TypeError);
});
