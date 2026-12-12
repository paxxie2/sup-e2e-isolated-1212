import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveOddIntegers } from '../src/math.mjs';

test('countPositiveOddIntegers counts strictly positive odd integers including duplicates', () => {
  assert.equal(countPositiveOddIntegers([]), 0);
  assert.equal(countPositiveOddIntegers([3, 3, 0, -0, -5, 4]), 2);
  assert.equal(countPositiveOddIntegers([1, 1, 1, 5, 5]), 5);
  assert.equal(countPositiveOddIntegers([0, -0, -1, -2, -3, 2, 4, 100]), 0);
  assert.equal(countPositiveOddIntegers([1, 2, 3, 4, 5, -7, 0, 9]), 4);
});

test('countPositiveOddIntegers handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(
    countPositiveOddIntegers([
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MAX_SAFE_INTEGER - 2,
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
    ]),
    3,
  );

  const unsafeValues = [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MAX_SAFE_INTEGER + 2,
    Number.MIN_SAFE_INTEGER - 1,
    Number.MIN_SAFE_INTEGER - 2,
    1e20,
    -1e20,
  ];

  for (const unsafe of unsafeValues) {
    assert.throws(() => countPositiveOddIntegers([unsafe]), TypeError);
  }
});

test('countPositiveOddIntegers throws TypeError for non-arrays', () => {
  const nonArrays = [
    null,
    undefined,
    3,
    '135',
    true,
    false,
    {},
    { 0: 1, 1: 3, length: 2 },
    new Int32Array([1, 3]),
    new Set([1, 3]),
    Object.create(Array.prototype),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countPositiveOddIntegers(input), TypeError);
  }
});

test('countPositiveOddIntegers throws TypeError for sparse arrays and prototype-shadowed holes', () => {
  assert.throws(() => countPositiveOddIntegers(new Array(1)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveOddIntegers([1, , 3]), TypeError);

  const deleted = [1, 3];
  delete deleted[0];
  assert.throws(() => countPositiveOddIntegers(deleted), TypeError);

  let protoGetterCalls = 0;
  const sparse = new Array(2);
  sparse[0] = 1;

  Object.defineProperty(Array.prototype, 1, {
    configurable: true,
    value: 3,
  });
  try {
    assert.throws(() => countPositiveOddIntegers(sparse), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  Object.defineProperty(Array.prototype, 1, {
    configurable: true,
    get() {
      protoGetterCalls += 1;
      return 3;
    },
  });
  try {
    assert.throws(() => countPositiveOddIntegers(sparse), TypeError);
    assert.equal(protoGetterCalls, 0);
  } finally {
    delete Array.prototype[1];
  }

  Object.defineProperty(Object.prototype, 1, {
    configurable: true,
    value: 3,
  });
  try {
    assert.throws(() => countPositiveOddIntegers(sparse), TypeError);
  } finally {
    delete Object.prototype[1];
  }
});

test('countPositiveOddIntegers throws TypeError for non-numbers, decimals, and non-finite numbers without coercion', () => {
  const invalidElements = [
    '3',
    '1',
    '',
    true,
    false,
    null,
    undefined,
    3n,
    1n,
    new Number(3),
    { valueOf: () => 3 },
    Symbol('3'),
    [3],
    0.5,
    1.5,
    -1.5,
    3.0000001,
    Number.EPSILON,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countPositiveOddIntegers([element]), TypeError);
  }
});

test('countPositiveOddIntegers validates in index order and reads each own getter once using the same value', () => {
  const readOrder = [];
  let reads0 = 0;
  let reads1 = 0;
  let reads2 = 0;

  const arr = [];
  Object.defineProperty(arr, 0, {
    enumerable: true,
    get() {
      reads0 += 1;
      readOrder.push(0);
      return reads0 === 1 ? 3 : 'not-a-number';
    },
  });
  Object.defineProperty(arr, 1, {
    enumerable: true,
    get() {
      reads1 += 1;
      readOrder.push(1);
      return reads1 === 1 ? 2 : 3;
    },
  });
  Object.defineProperty(arr, 2, {
    enumerable: true,
    get() {
      reads2 += 1;
      readOrder.push(2);
      if (reads2 > 1) {
        throw new Error('should not be read twice');
      }
      return 5;
    },
  });

  assert.equal(countPositiveOddIntegers(arr), 2);
  assert.deepEqual(readOrder, [0, 1, 2]);
  assert.equal(reads0, 1);
  assert.equal(reads1, 1);
  assert.equal(reads2, 1);

  // When an earlier index fails validation, later getters must not be read.
  const failReadOrder = [];
  let laterReads = 0;
  const failArr = [];
  Object.defineProperty(failArr, 0, {
    enumerable: true,
    get() {
      failReadOrder.push(0);
      return 1;
    },
  });
  Object.defineProperty(failArr, 1, {
    enumerable: true,
    get() {
      failReadOrder.push(1);
      return failReadOrder.length === 2 ? '3' : 3;
    },
  });
  Object.defineProperty(failArr, 2, {
    enumerable: true,
    get() {
      laterReads += 1;
      failReadOrder.push(2);
      return 7;
    },
  });

  assert.throws(() => countPositiveOddIntegers(failArr), TypeError);
  assert.deepEqual(failReadOrder, [0, 1]);
  assert.equal(laterReads, 0);

  // When an earlier index is a hole, later getters must not be read.
  let afterHoleReads = 0;
  const holeArr = new Array(3);
  holeArr[0] = 1;
  Object.defineProperty(holeArr, 2, {
    enumerable: true,
    get() {
      afterHoleReads += 1;
      return 7;
    },
  });
  assert.throws(() => countPositiveOddIntegers(holeArr), TypeError);
  assert.equal(afterHoleReads, 0);
});

test('countPositiveOddIntegers does not mutate input array', () => {
  const input = [3, 3, 0, -0, -5, 4];
  const snapshot = [...input];

  assert.equal(countPositiveOddIntegers(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, 6);
  assert.equal(Object.is(input[3], -0), true);

  const frozen = Object.freeze([3, 3, 0, -0, -5, 4]);
  assert.equal(countPositiveOddIntegers(frozen), 2);
});

test('add named export remains preserved', () => {
  assert.equal(add(2, 3), 5);
});
