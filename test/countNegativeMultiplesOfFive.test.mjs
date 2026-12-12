import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfFive,
  countPositiveMultiplesOfFive,
} from '../src/math.mjs';

test('countNegativeMultiplesOfFive counts negative multiples of 5 and duplicates', () => {
  assert.equal(countNegativeMultiplesOfFive([]), 0);
  assert.equal(countNegativeMultiplesOfFive([-10, -10, 0, -0, 5, -2]), 2);
  assert.equal(countNegativeMultiplesOfFive([-5, -5, -15, -15, -25]), 5);
  assert.equal(
    countNegativeMultiplesOfFive([0, -0, 5, 10, 15, -1, -2, -3, -4, -6, -9]),
    0,
  );
  assert.equal(
    countNegativeMultiplesOfFive([-5, 5, 0, -0, -15, -20, -21, -5]),
    4,
  );
});

test('countNegativeMultiplesOfFive handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(
    countNegativeMultiplesOfFive([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      Number.MIN_SAFE_INTEGER + 6,
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER - 1,
    ]),
    2,
  );

  for (const unsafeValue of [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MAX_SAFE_INTEGER + 9,
    Number.MIN_SAFE_INTEGER - 1,
    Number.MIN_SAFE_INTEGER - 9,
  ]) {
    assert.throws(() => countNegativeMultiplesOfFive([unsafeValue]), TypeError);
  }
});

test('countNegativeMultiplesOfFive rejects non-array inputs with TypeError', () => {
  assert.throws(() => countNegativeMultiplesOfFive(), TypeError);

  const nonArrays = [
    undefined,
    null,
    -5,
    '-5',
    true,
    {},
    { 0: -5, length: 1 },
    new Int32Array([-5, -10]),
    new Set([-5, -10]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNegativeMultiplesOfFive(input), TypeError);
  }
});

test('countNegativeMultiplesOfFive rejects sparse arrays and prototype-shadowed holes', () => {
  const deleted = [-5, -10];
  delete deleted[1];

  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNegativeMultiplesOfFive([-5, , -10]), TypeError);
  assert.throws(() => countNegativeMultiplesOfFive(new Array(2)), TypeError);
  assert.throws(() => countNegativeMultiplesOfFive(deleted), TypeError);

  const customProto = Object.create(Array.prototype);
  let protoGetterCalls = 0;
  Object.defineProperty(customProto, 1, {
    configurable: true,
    get() {
      protoGetterCalls += 1;
      return -10;
    },
  });
  const shadowedByCustomProto = [-5, , -15];
  Object.setPrototypeOf(shadowedByCustomProto, customProto);
  assert.throws(
    () => countNegativeMultiplesOfFive(shadowedByCustomProto),
    TypeError,
  );
  assert.equal(protoGetterCalls, 0);

  Object.defineProperty(Array.prototype, 1, {
    configurable: true,
    writable: true,
    value: -10,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countNegativeMultiplesOfFive([-5, , -15]), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  Object.defineProperty(Object.prototype, 1, {
    configurable: true,
    writable: true,
    value: -10,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countNegativeMultiplesOfFive([-5, , -15]), TypeError);
  } finally {
    delete Object.prototype[1];
  }
});

test('countNegativeMultiplesOfFive rejects non-numbers, decimals, and non-finite numbers without coercion', () => {
  const invalidElements = [
    '-5',
    '-10',
    '5',
    -5n,
    5n,
    true,
    false,
    null,
    undefined,
    {},
    [-5],
    new Number(-5),
    { valueOf: () => -5 },
    Symbol('-5'),
    -5.5,
    -5.1,
    5.5,
    -0.5,
    Number.EPSILON,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const invalidElement of invalidElements) {
    assert.throws(
      () => countNegativeMultiplesOfFive([invalidElement]),
      TypeError,
    );
  }
});

test('countNegativeMultiplesOfFive reads each own index once in index order and keeps first-read value', () => {
  const reads = [];
  const counts = [0, 0, 0];
  const initialValues = [-5, -3, -10];
  const changedAfterFirstRead = [5, -5, 'invalid'];
  const arrayWithGetters = [];

  for (let index = 0; index < initialValues.length; index += 1) {
    Object.defineProperty(arrayWithGetters, index, {
      enumerable: true,
      configurable: true,
      get() {
        reads.push(index);
        counts[index] += 1;
        return counts[index] === 1
          ? initialValues[index]
          : changedAfterFirstRead[index];
      },
    });
  }

  assert.equal(countNegativeMultiplesOfFive(arrayWithGetters), 2);
  assert.deepEqual(reads, [0, 1, 2]);
  assert.deepEqual(counts, [1, 1, 1]);

  let firstIndexCalls = 0;
  let secondIndexCalls = 0;
  let thirdIndexCalls = 0;
  const failFastArray = [];

  Object.defineProperty(failFastArray, 0, {
    enumerable: true,
    get() {
      firstIndexCalls += 1;
      return -5;
    },
  });
  Object.defineProperty(failFastArray, 1, {
    enumerable: true,
    get() {
      secondIndexCalls += 1;
      return -1.5;
    },
  });
  Object.defineProperty(failFastArray, 2, {
    enumerable: true,
    get() {
      thirdIndexCalls += 1;
      return -10;
    },
  });

  assert.throws(() => countNegativeMultiplesOfFive(failFastArray), TypeError);
  assert.equal(firstIndexCalls, 1);
  assert.equal(secondIndexCalls, 1);
  assert.equal(thirdIndexCalls, 0);

  let afterHoleCalls = 0;
  const holeBeforeGetter = new Array(2);
  Object.defineProperty(holeBeforeGetter, 1, {
    enumerable: true,
    get() {
      afterHoleCalls += 1;
      return -5;
    },
  });

  assert.throws(() => countNegativeMultiplesOfFive(holeBeforeGetter), TypeError);
  assert.equal(afterHoleCalls, 0);
});

test('countNegativeMultiplesOfFive does not mutate input arrays', () => {
  const input = [-10, -10, 0, -0, 5, -2];
  assert.equal(countNegativeMultiplesOfFive(input), 2);
  assert.deepEqual(input, [-10, -10, 0, -0, 5, -2]);
  assert.equal(Object.is(input[3], -0), true);

  const frozen = Object.freeze([-5, -10, 5, 0, -3]);
  assert.equal(countNegativeMultiplesOfFive(frozen), 2);
});

test('existing exports keep their names, signatures, and behavior', () => {
  assert.equal(add.length, 2);
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);

  assert.equal(countPositiveMultiplesOfFive.length, 1);
  assert.equal(countPositiveMultiplesOfFive([10, 10, 0, -0, -5, 2]), 2);

  assert.equal(countNegativeMultiplesOfFive.length, 1);
});
