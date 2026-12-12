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

test('groupIntegers pads only short trailing groups with zeros when pad is true', () => {
  assert.deepEqual(groupIntegers([1, 2, 3, 4, 5], 2, true), [
    [1, 2],
    [3, 4],
    [5, 0],
  ]);
  assert.deepEqual(groupIntegers([1, 2, 3, 4, 5], 4, true), [
    [1, 2, 3, 4],
    [5, 0, 0, 0],
  ]);
  assert.deepEqual(groupIntegers([10, 20], 5, true), [[10, 20, 0, 0, 0]]);
  assert.deepEqual(
    groupIntegers([Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER], 3, true),
    [[Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 0]],
  );
});

test('groupIntegers with pad true leaves exact multiples, size 1, and empty input unchanged', () => {
  assert.deepEqual(groupIntegers([1, 2, 3, 4], 2, true), [
    [1, 2],
    [3, 4],
  ]);
  assert.deepEqual(groupIntegers([10, 20, 30], 1, true), [[10], [20], [30]]);
  assert.deepEqual(groupIntegers([10, 20, 30], 3, true), [[10, 20, 30]]);
  assert.deepEqual(groupIntegers([], 1, true), []);
  assert.deepEqual(groupIntegers([], 3, true), []);
  assert.deepEqual(groupIntegers([], Number.MAX_SAFE_INTEGER, true), []);
  assert.deepEqual(groupIntegers([], 2 ** 32, true), []);
});

test('groupIntegers treats pad false and explicit undefined as default unpadded behavior', () => {
  assert.deepEqual(groupIntegers([1, 2, 3, 4, 5], 2, false), [
    [1, 2],
    [3, 4],
    [5],
  ]);
  assert.deepEqual(groupIntegers([1, 2, 3, 4, 5], 2, undefined), [
    [1, 2],
    [3, 4],
    [5],
  ]);
  assert.deepEqual(
    groupIntegers([10, 20, 30], Number.MAX_SAFE_INTEGER, false),
    [[10, 20, 30]],
  );
  assert.deepEqual(groupIntegers([], 3, false), []);
  assert.deepEqual(groupIntegers([], 3, undefined), []);
});

test('groupIntegers with pad true does not mutate input', () => {
  const input = [4, 2, 9, 1, 5];
  const snapshot = [...input];
  const grouped = groupIntegers(input, 3, true);

  assert.deepEqual(grouped, [
    [4, 2, 9],
    [1, 5, 0],
  ]);
  assert.deepEqual(input, snapshot);

  grouped[1][2] = 999;
  grouped.push([42]);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([1, 2, 3, 4, 5]);
  assert.deepEqual(groupIntegers(frozen, 3, true), [
    [1, 2, 3],
    [4, 5, 0],
  ]);
});

test('groupIntegers throws TypeError for non-boolean pad values', () => {
  const invalidPads = [
    null,
    0,
    1,
    'true',
    '',
    {},
    [],
    new Boolean(true),
  ];

  for (const badPad of invalidPads) {
    assert.throws(() => groupIntegers([1, 2, 3], 2, badPad), TypeError);
    assert.throws(() => groupIntegers([], 2, badPad), TypeError);
  }
});

test('groupIntegers throws TypeError when padding requires a length exceeding maximum JS array length', () => {
  assert.throws(() => groupIntegers([1], 2 ** 32, true), TypeError);
  assert.throws(
    () => groupIntegers([1, 2], Number.MAX_SAFE_INTEGER, true),
    TypeError,
  );
});
