import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countNonPositiveEvenIntegers } from '../src/math.mjs';

test('counts non-positive even integers including 0, -0, and duplicates', () => {
  assert.equal(countNonPositiveEvenIntegers([]), 0);
  assert.equal(countNonPositiveEvenIntegers([-2, -2, 0, -0, -5, 4]), 4);
  assert.equal(countNonPositiveEvenIntegers([0]), 1);
  assert.equal(countNonPositiveEvenIntegers([-0]), 1);
  assert.equal(countNonPositiveEvenIntegers([0, -0, -4, -4, -6]), 5);
  assert.equal(countNonPositiveEvenIntegers([1, 2, 4, -1, -3, -5]), 0);
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(countNonPositiveEvenIntegers([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countNonPositiveEvenIntegers([Number.MIN_SAFE_INTEGER + 1]), 1);
  assert.equal(countNonPositiveEvenIntegers([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countNonPositiveEvenIntegers([Number.MAX_SAFE_INTEGER - 1]), 0);
  assert.equal(
    countNonPositiveEvenIntegers([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MAX_SAFE_INTEGER,
      0,
      -0,
    ]),
    3,
  );

  const unsafeInputs = [
    [Number.MIN_SAFE_INTEGER - 1],
    [Number.MAX_SAFE_INTEGER + 1],
    [-(2 ** 53)],
    [2 ** 53],
    [-1e20],
    [1e20],
  ];

  for (const input of unsafeInputs) {
    assert.throws(() => countNonPositiveEvenIntegers(input), TypeError);
  }
});

test('throws TypeError for non-array inputs', () => {
  const nonArrays = [
    null,
    undefined,
    0,
    -2,
    true,
    '-2',
    {},
    { 0: -2, length: 1 },
    new Set([-2, 0]),
    new Int32Array([-2, 0]),
    () => [-2],
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNonPositiveEvenIntegers(input), TypeError);
  }
});

test('throws TypeError for sparse arrays and prototype-masked holes', () => {
  assert.throws(() => countNonPositiveEvenIntegers(new Array(1)), TypeError);
  assert.throws(() => countNonPositiveEvenIntegers(new Array(3)), TypeError);
  assert.throws(() => countNonPositiveEvenIntegers([0, , -2]), TypeError);

  const deleted = [-2, -4];
  delete deleted[0];
  assert.throws(() => countNonPositiveEvenIntegers(deleted), TypeError);

  const arrayProtoHole = new Array(1);
  Object.defineProperty(Array.prototype, 0, {
    value: -2,
    configurable: true,
    writable: true,
  });
  try {
    assert.throws(() => countNonPositiveEvenIntegers(arrayProtoHole), TypeError);
  } finally {
    delete Array.prototype[0];
  }

  const objectProtoHole = [0, , -2];
  Object.defineProperty(Object.prototype, 1, {
    value: -4,
    configurable: true,
    writable: true,
  });
  try {
    assert.throws(() => countNonPositiveEvenIntegers(objectProtoHole), TypeError);
  } finally {
    delete Object.prototype[1];
  }

  let protoGetterCalls = 0;
  const protoGetterHole = new Array(1);
  Object.defineProperty(Array.prototype, 0, {
    get() {
      protoGetterCalls += 1;
      return -2;
    },
    configurable: true,
  });
  try {
    assert.throws(() => countNonPositiveEvenIntegers(protoGetterHole), TypeError);
    assert.equal(protoGetterCalls, 0);
  } finally {
    delete Array.prototype[0];
  }
});

test('throws TypeError for non-number, fractional, and non-finite elements without coercion', () => {
  const invalidElements = [
    '-2',
    '0',
    '',
    false,
    true,
    0n,
    -2n,
    null,
    undefined,
    Symbol('0'),
    {},
    [-2],
    new Number(0),
    { valueOf: () => -2 },
    -2.5,
    0.1,
    -0.1,
    2.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countNonPositiveEvenIntegers([element]), TypeError);
  }
});

test('reads each own index once in order and reuses the read value', () => {
  const readOrder = [];
  const callCounts = [0, 0, 0];
  const values = new Array(3);

  Object.defineProperty(values, 0, {
    enumerable: true,
    configurable: true,
    get() {
      callCounts[0] += 1;
      readOrder.push(0);
      return callCounts[0] === 1 ? -2 : 'invalid';
    },
  });

  Object.defineProperty(values, 1, {
    enumerable: true,
    configurable: true,
    get() {
      callCounts[1] += 1;
      readOrder.push(1);
      return callCounts[1] === 1 ? -0 : 3;
    },
  });

  Object.defineProperty(values, 2, {
    enumerable: true,
    configurable: true,
    get() {
      callCounts[2] += 1;
      readOrder.push(2);
      return callCounts[2] === 1 ? -3 : -4;
    },
  });

  assert.equal(countNonPositiveEvenIntegers(values), 2);
  assert.deepEqual(callCounts, [1, 1, 1]);
  assert.deepEqual(readOrder, [0, 1, 2]);
});

test('validates in index order and stops before reading elements after an invalid item or hole', () => {
  let laterGetterCalls = 0;
  const withInvalidFirst = new Array(2);
  withInvalidFirst[0] = '0';
  Object.defineProperty(withInvalidFirst, 1, {
    enumerable: true,
    configurable: true,
    get() {
      laterGetterCalls += 1;
      return -2;
    },
  });

  assert.throws(() => countNonPositiveEvenIntegers(withInvalidFirst), TypeError);
  assert.equal(laterGetterCalls, 0);

  const withHoleFirst = new Array(2);
  Object.defineProperty(withHoleFirst, 1, {
    enumerable: true,
    configurable: true,
    get() {
      laterGetterCalls += 1;
      return -2;
    },
  });

  assert.throws(() => countNonPositiveEvenIntegers(withHoleFirst), TypeError);
  assert.equal(laterGetterCalls, 0);
});

test('does not mutate input arrays and preserves add export', () => {
  const input = [-2, 0, -0, -5, 4];
  const snapshot = [...input];

  assert.equal(countNonPositiveEvenIntegers(input), 3);
  assert.deepEqual(input, snapshot);
  assert.equal(Object.is(input[2], -0), true);

  const frozen = Object.freeze([-4, -2, 0, 2, -3]);
  assert.equal(countNonPositiveEvenIntegers(frozen), 3);

  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});
