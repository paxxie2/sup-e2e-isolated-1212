import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveMultiplesOfFive } from '../src/math.mjs';

test('countPositiveMultiplesOfFive counts positive multiples of 5 and duplicates', () => {
  assert.equal(countPositiveMultiplesOfFive([]), 0);
  assert.equal(countPositiveMultiplesOfFive([10, 10, 0, -0, -5, 2]), 2);
  assert.equal(countPositiveMultiplesOfFive([5, 5, 15, 15, 25]), 5);
  assert.equal(
    countPositiveMultiplesOfFive([0, -0, -5, -10, -15, 1, 2, 3, 4, 6, 9]),
    0,
  );
  assert.equal(countPositiveMultiplesOfFive([5, -5, 0, -0, 15, 20, 21, 5]), 4);
});

test('countPositiveMultiplesOfFive handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(
    countPositiveMultiplesOfFive([
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MAX_SAFE_INTEGER - 6,
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
    ]),
    2,
  );

  for (const unsafeValue of [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MAX_SAFE_INTEGER + 9,
    Number.MIN_SAFE_INTEGER - 1,
    Number.MIN_SAFE_INTEGER - 9,
  ]) {
    assert.throws(() => countPositiveMultiplesOfFive([unsafeValue]), TypeError);
  }
});

test('countPositiveMultiplesOfFive rejects non-array inputs with TypeError', () => {
  assert.throws(() => countPositiveMultiplesOfFive(), TypeError);

  const nonArrays = [
    undefined,
    null,
    5,
    '5',
    true,
    {},
    { 0: 5, length: 1 },
    new Int32Array([5, 10]),
    new Set([5, 10]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countPositiveMultiplesOfFive(input), TypeError);
  }
});

test('countPositiveMultiplesOfFive rejects sparse arrays and prototype-shadowed holes', () => {
  const deleted = [5, 10];
  delete deleted[1];

  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfFive([5, , 10]), TypeError);
  assert.throws(() => countPositiveMultiplesOfFive(new Array(2)), TypeError);
  assert.throws(() => countPositiveMultiplesOfFive(deleted), TypeError);

  const customProto = Object.create(Array.prototype);
  let protoGetterCalls = 0;
  Object.defineProperty(customProto, 1, {
    configurable: true,
    get() {
      protoGetterCalls += 1;
      return 10;
    },
  });
  const shadowedByCustomProto = [5, , 15];
  Object.setPrototypeOf(shadowedByCustomProto, customProto);
  assert.throws(() => countPositiveMultiplesOfFive(shadowedByCustomProto), TypeError);
  assert.equal(protoGetterCalls, 0);

  Object.defineProperty(Array.prototype, 1, {
    configurable: true,
    writable: true,
    value: 10,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countPositiveMultiplesOfFive([5, , 15]), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  Object.defineProperty(Object.prototype, 1, {
    configurable: true,
    writable: true,
    value: 10,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countPositiveMultiplesOfFive([5, , 15]), TypeError);
  } finally {
    delete Object.prototype[1];
  }
});

test('countPositiveMultiplesOfFive rejects non-numbers, decimals, and non-finite numbers without coercion', () => {
  const invalidElements = [
    '5',
    '10',
    5n,
    true,
    false,
    null,
    undefined,
    {},
    [5],
    new Number(5),
    { valueOf: () => 5 },
    Symbol('5'),
    5.5,
    5.1,
    -5.5,
    0.5,
    Number.EPSILON,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const invalidElement of invalidElements) {
    assert.throws(() => countPositiveMultiplesOfFive([invalidElement]), TypeError);
  }
});

test('countPositiveMultiplesOfFive reads each own index once in index order', () => {
  const reads = [];
  const counts = [0, 0, 0];
  const initialValues = [5, 3, 10];
  const arrayWithGetters = [];

  for (let index = 0; index < initialValues.length; index += 1) {
    Object.defineProperty(arrayWithGetters, index, {
      enumerable: true,
      configurable: true,
      get() {
        reads.push(index);
        counts[index] += 1;
        return counts[index] === 1 ? initialValues[index] : 'invalid';
      },
    });
  }

  assert.equal(countPositiveMultiplesOfFive(arrayWithGetters), 2);
  assert.deepEqual(reads, [0, 1, 2]);
  assert.deepEqual(counts, [1, 1, 1]);

  let thirdIndexCalls = 0;
  let firstIndexCalls = 0;
  let secondIndexCalls = 0;
  const failFastArray = [];

  Object.defineProperty(failFastArray, 0, {
    enumerable: true,
    get() {
      firstIndexCalls += 1;
      return 5;
    },
  });
  Object.defineProperty(failFastArray, 1, {
    enumerable: true,
    get() {
      secondIndexCalls += 1;
      return 1.5;
    },
  });
  Object.defineProperty(failFastArray, 2, {
    enumerable: true,
    get() {
      thirdIndexCalls += 1;
      return 10;
    },
  });

  assert.throws(() => countPositiveMultiplesOfFive(failFastArray), TypeError);
  assert.equal(firstIndexCalls, 1);
  assert.equal(secondIndexCalls, 1);
  assert.equal(thirdIndexCalls, 0);

  let afterHoleCalls = 0;
  const holeBeforeGetter = new Array(2);
  Object.defineProperty(holeBeforeGetter, 1, {
    enumerable: true,
    get() {
      afterHoleCalls += 1;
      return 5;
    },
  });

  assert.throws(() => countPositiveMultiplesOfFive(holeBeforeGetter), TypeError);
  assert.equal(afterHoleCalls, 0);
});

test('countPositiveMultiplesOfFive does not mutate input arrays', () => {
  const input = [10, 10, 0, -0, -5, 2];
  assert.equal(countPositiveMultiplesOfFive(input), 2);
  assert.deepEqual(input, [10, 10, 0, -0, -5, 2]);
  assert.equal(Object.is(input[3], -0), true);

  const frozen = Object.freeze([5, 10, -5, 0, 3]);
  assert.equal(countPositiveMultiplesOfFive(frozen), 2);
});

test('existing add export keeps its name, signature, and behavior', () => {
  assert.equal(add.length, 2);
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});
