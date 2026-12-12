import assert from 'node:assert/strict';
import test from 'node:test';
import { sumPositiveIntegers } from '../src/math.mjs';

test('sumPositiveIntegers sums positive integers, ignores negatives and zeros, and sums duplicates individually', () => {
  assert.equal(sumPositiveIntegers([1, 2, 3]), 6);
  assert.equal(sumPositiveIntegers([-1, 5, -10, 3]), 8);
  assert.equal(sumPositiveIntegers([0, -0, 4, 0]), 4);
  assert.equal(sumPositiveIntegers([2, 2, 2, -2, -2, 0, 5, 5]), 16);
});

test('sumPositiveIntegers returns +0 for empty array and arrays with no positive integers', () => {
  assert.ok(Object.is(sumPositiveIntegers([]), 0));
  assert.ok(Object.is(sumPositiveIntegers([0, -0, -1, -2, Number.MIN_SAFE_INTEGER]), 0));
});

test('sumPositiveIntegers rejects sparse arrays including prototype-shadowed holes', () => {
  assert.throws(() => sumPositiveIntegers([1, , 3]), TypeError);
  assert.throws(() => sumPositiveIntegers(new Array(3)), TypeError);

  const deleted = [1, 2, 3];
  delete deleted[1];
  assert.throws(() => sumPositiveIntegers(deleted), TypeError);

  const proto = Object.create(Array.prototype);
  proto[1] = 2;
  const customShadowed = [1, , 3];
  Object.setPrototypeOf(customShadowed, proto);
  assert.throws(() => sumPositiveIntegers(customShadowed), TypeError);

  Array.prototype[1] = 2;
  try {
    const arrayProtoShadowed = [1, , 3];
    assert.throws(() => sumPositiveIntegers(arrayProtoShadowed), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('sumPositiveIntegers rejects non-array inputs and invalid element types or values without coercion', () => {
  const nonArrays = [
    undefined,
    null,
    42,
    '123',
    true,
    {},
    { 0: 1, 1: 2, length: 2 },
    new Set([1, 2]),
    new Int32Array([1, 2]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => sumPositiveIntegers(input), TypeError);
  }

  const invalidElements = [
    ['1'],
    [1, '2'],
    [true],
    [false],
    [null],
    [undefined],
    [1n],
    [{}],
    [[]],
    [Symbol('1')],
    [new Number(1)],
    [1.5],
    [-0.5],
    [1, -2.25],
    [NaN],
    [Infinity],
    [-Infinity],
    [1, -Infinity],
  ];

  for (const input of invalidElements) {
    assert.throws(() => sumPositiveIntegers(input), TypeError);
  }
});

test('sumPositiveIntegers enforces safe integer boundaries and sums in original order', () => {
  assert.equal(sumPositiveIntegers([Number.MAX_SAFE_INTEGER]), Number.MAX_SAFE_INTEGER);
  assert.equal(sumPositiveIntegers([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(
    sumPositiveIntegers([Number.MIN_SAFE_INTEGER, 0, 1, Number.MAX_SAFE_INTEGER]),
    Number.MAX_SAFE_INTEGER + 1,
  );

  assert.equal(
    sumPositiveIntegers([Number.MAX_SAFE_INTEGER, 1, 1, 1]),
    9007199254740992,
  );
  assert.equal(
    sumPositiveIntegers([1, 1, 1, Number.MAX_SAFE_INTEGER]),
    9007199254740994,
  );

  const unsafeInputs = [
    [Number.MAX_SAFE_INTEGER + 1],
    [Number.MIN_SAFE_INTEGER - 1],
    [1, 2, Number.MAX_SAFE_INTEGER + 1],
    [1, 2, Number.MIN_SAFE_INTEGER - 1],
  ];

  for (const input of unsafeInputs) {
    assert.throws(() => sumPositiveIntegers(input), TypeError);
  }
});

test('sumPositiveIntegers does not mutate the input array', () => {
  const input = [3, -2, 0, 3, -5];
  const snapshot = [...input];
  assert.equal(sumPositiveIntegers(input), 6);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([3, -1, 0, 3]);
  assert.equal(sumPositiveIntegers(frozen), 6);
});
