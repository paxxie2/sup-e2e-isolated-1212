import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveMultiplesOfThree } from '../src/math.mjs';

test('countPositiveMultiplesOfThree counts strictly positive multiples of 3', () => {
  const emptyResult = countPositiveMultiplesOfThree([]);
  assert.equal(typeof emptyResult, 'number');
  assert.equal(emptyResult, 0);

  assert.equal(countPositiveMultiplesOfThree([6, 6, 0, -0, -3, 2]), 2);
  assert.equal(countPositiveMultiplesOfThree([3, 3, 3, 9, 9]), 5);
  assert.equal(countPositiveMultiplesOfThree([0, -0, -3, -6, -9, -1, 1, 2, 4, 5, 7, 8]), 0);
  assert.equal(countPositiveMultiplesOfThree([3]), 1);
  assert.equal(countPositiveMultiplesOfThree([1, 3, 4, 6, 9, 10, 12]), 4);
});

test('countPositiveMultiplesOfThree handles safe integer boundaries and rejects unsafe integers', () => {
  // Number.MAX_SAFE_INTEGER = 9007199254740991 (% 3 === 1)
  // Number.MAX_SAFE_INTEGER - 1 = 9007199254740990 (% 3 === 0)
  // Number.MIN_SAFE_INTEGER = -9007199254740991
  // Number.MIN_SAFE_INTEGER + 1 = -9007199254740990 (negative multiple of 3)
  assert.equal(countPositiveMultiplesOfThree([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countPositiveMultiplesOfThree([Number.MAX_SAFE_INTEGER - 1]), 1);
  assert.equal(countPositiveMultiplesOfThree([Number.MAX_SAFE_INTEGER - 2]), 0);
  assert.equal(
    countPositiveMultiplesOfThree([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MAX_SAFE_INTEGER,
    ]),
    1,
  );

  for (const unsafeValue of [
    Number.MAX_SAFE_INTEGER + 1,
    9007199254740996,
    Number.MIN_SAFE_INTEGER - 1,
    1e20,
    -1e20,
  ]) {
    assert.throws(() => countPositiveMultiplesOfThree([unsafeValue]), TypeError);
  }
});

test('countPositiveMultiplesOfThree rejects non-array inputs with TypeError', () => {
  const nonArrays = [
    undefined,
    null,
    3,
    '3',
    true,
    false,
    {},
    { 0: 3, length: 1 },
    new Int32Array([3, 6]),
    new Set([3, 6]),
    Object.create(Array.prototype),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countPositiveMultiplesOfThree(input), TypeError);
  }
});

test('countPositiveMultiplesOfThree rejects sparse arrays and prototype-shadowed holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfThree([, 3]), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfThree([3, , 6]), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfThree([3, ,]), TypeError);
  assert.throws(() => countPositiveMultiplesOfThree(new Array(1)), TypeError);

  const deleted = [3, 6];
  delete deleted[0];
  assert.throws(() => countPositiveMultiplesOfThree(deleted), TypeError);

  // Hole shadowed by a value on Array.prototype
  const hadOwnProto0 = Object.hasOwn(Array.prototype, 0);
  const prevProto0 = Object.getOwnPropertyDescriptor(Array.prototype, 0);
  let protoGetterCalls = 0;
  try {
    Object.defineProperty(Array.prototype, 0, {
      configurable: true,
      get() {
        protoGetterCalls += 1;
        return 3;
      },
    });
    const sparse = new Array(2);
    sparse[1] = 6;
    assert.throws(() => countPositiveMultiplesOfThree(sparse), TypeError);
    assert.equal(protoGetterCalls, 0);
  } finally {
    if (hadOwnProto0 && prevProto0) {
      Object.defineProperty(Array.prototype, 0, prevProto0);
    } else {
      delete Array.prototype[0];
    }
  }

  // Hole shadowed by a value on Object.prototype
  const hadOwnObjProto1 = Object.hasOwn(Object.prototype, 1);
  const prevObjProto1 = Object.getOwnPropertyDescriptor(Object.prototype, 1);
  try {
    Object.defineProperty(Object.prototype, 1, {
      configurable: true,
      value: 6,
      writable: true,
    });
    const sparse = [3];
    sparse.length = 2;
    assert.throws(() => countPositiveMultiplesOfThree(sparse), TypeError);
  } finally {
    if (hadOwnObjProto1 && prevObjProto1) {
      Object.defineProperty(Object.prototype, 1, prevObjProto1);
    } else {
      delete Object.prototype[1];
    }
  }
});

test('countPositiveMultiplesOfThree rejects non-numbers, decimals, and non-finite numbers without coercion', () => {
  let coercionCalls = 0;
  const coercibleValueOf = {
    valueOf() {
      coercionCalls += 1;
      return 3;
    },
  };
  const coerciblePrimitive = {
    [Symbol.toPrimitive]() {
      coercionCalls += 1;
      return 3;
    },
  };

  const invalidElements = [
    '3',
    new Number(3),
    3n,
    true,
    false,
    null,
    undefined,
    {},
    [3],
    coercibleValueOf,
    coerciblePrimitive,
    3.5,
    3.1,
    -3.5,
    0.1,
    Number.EPSILON,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const invalid of invalidElements) {
    assert.throws(() => countPositiveMultiplesOfThree([3, invalid]), TypeError);
  }
  assert.equal(coercionCalls, 0);
});

test('countPositiveMultiplesOfThree reads each own index once in order and uses that value', () => {
  const readOrder = [];
  let reads0 = 0;
  let reads1 = 0;
  let reads2 = 0;

  const arr = [];
  Object.defineProperty(arr, 0, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(0);
      reads0 += 1;
      if (reads0 === 1) {
        return 6;
      }
      throw new Error('index 0 should not be read more than once');
    },
  });
  Object.defineProperty(arr, 1, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(1);
      reads1 += 1;
      return reads1 === 1 ? 2 : 6;
    },
  });
  Object.defineProperty(arr, 2, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(2);
      reads2 += 1;
      return reads2 === 1 ? 9 : 1;
    },
  });

  assert.equal(countPositiveMultiplesOfThree(arr), 2);
  assert.deepEqual(readOrder, [0, 1, 2]);
  assert.equal(reads0, 1);
  assert.equal(reads1, 1);
  assert.equal(reads2, 1);
});

test('countPositiveMultiplesOfThree validates sequentially and stops before later indices on error', () => {
  let reads0 = 0;
  let reads1 = 0;
  let reads2 = 0;

  const arrWithInvalidGetter = [];
  Object.defineProperty(arrWithInvalidGetter, 0, {
    enumerable: true,
    configurable: true,
    get() {
      reads0 += 1;
      return 3;
    },
  });
  Object.defineProperty(arrWithInvalidGetter, 1, {
    enumerable: true,
    configurable: true,
    get() {
      reads1 += 1;
      return 3.5;
    },
  });
  Object.defineProperty(arrWithInvalidGetter, 2, {
    enumerable: true,
    configurable: true,
    get() {
      reads2 += 1;
      return 6;
    },
  });

  assert.throws(() => countPositiveMultiplesOfThree(arrWithInvalidGetter), TypeError);
  assert.equal(reads0, 1);
  assert.equal(reads1, 1);
  assert.equal(reads2, 0);

  let afterHoleReads = 0;
  const arrWithHoleBeforeGetter = new Array(2);
  Object.defineProperty(arrWithHoleBeforeGetter, 1, {
    enumerable: true,
    configurable: true,
    get() {
      afterHoleReads += 1;
      return 6;
    },
  });

  assert.throws(() => countPositiveMultiplesOfThree(arrWithHoleBeforeGetter), TypeError);
  assert.equal(afterHoleReads, 0);
});

test('countPositiveMultiplesOfThree does not mutate input arrays', () => {
  const input = [6, 6, 0, -0, -3, 2];
  assert.equal(countPositiveMultiplesOfThree(input), 2);
  assert.equal(input.length, 6);
  assert.deepEqual(input, [6, 6, 0, -0, -3, 2]);
  assert.ok(Object.is(input[2], 0));
  assert.ok(Object.is(input[3], -0));

  const frozen = Object.freeze([3, 6, 2]);
  assert.equal(countPositiveMultiplesOfThree(frozen), 2);

  const invalidInput = [3, 'bad', 6];
  assert.throws(() => countPositiveMultiplesOfThree(invalidInput), TypeError);
  assert.deepEqual(invalidInput, [3, 'bad', 6]);
});

test('add export remains compatible', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add.length, 2);
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
});
