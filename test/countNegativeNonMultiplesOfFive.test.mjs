import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfFive,
  countNegativeNonMultiplesOfFive,
  countPositiveMultiplesOfFive,
  countPositiveNonMultiplesOfFive,
} from '../src/math.mjs';

test('countNegativeNonMultiplesOfFive counts negative non-multiples of 5 and duplicates', () => {
  assert.equal(countNegativeNonMultiplesOfFive([]), 0);
  assert.equal(countNegativeNonMultiplesOfFive([-1, -1, -2, 0, -0, -5, 3]), 3);
  assert.equal(
    countNegativeNonMultiplesOfFive([-1, -2, -3, -4, -6, -7, -8, -9, -1, -4]),
    10,
  );
  assert.equal(
    countNegativeNonMultiplesOfFive([
      0, -0, -5, -10, -15, 1, 2, 3, 4, 5, 10,
    ]),
    0,
  );
  assert.equal(
    countNegativeNonMultiplesOfFive([-5, 5, 0, -0, -1, -2, -10, -11, -20, -21, -1]),
    5,
  );
});

test('countNegativeNonMultiplesOfFive handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(
    countNegativeNonMultiplesOfFive([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      Number.MIN_SAFE_INTEGER + 2,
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
    assert.throws(
      () => countNegativeNonMultiplesOfFive([unsafeValue]),
      TypeError,
    );
  }
});

test('countNegativeNonMultiplesOfFive rejects non-array inputs with TypeError', () => {
  assert.throws(() => countNegativeNonMultiplesOfFive(), TypeError);

  const nonArrays = [
    undefined,
    null,
    -1,
    '-1',
    true,
    {},
    { 0: -1, length: 1 },
    new Int32Array([-1, -2]),
    new Set([-1, -2]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNegativeNonMultiplesOfFive(input), TypeError);
  }
});

test('countNegativeNonMultiplesOfFive rejects sparse arrays and prototype-shadowed holes', () => {
  const deleted = [-1, -2];
  delete deleted[1];

  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNegativeNonMultiplesOfFive([-1, , -2]), TypeError);
  assert.throws(() => countNegativeNonMultiplesOfFive(new Array(2)), TypeError);
  assert.throws(() => countNegativeNonMultiplesOfFive(deleted), TypeError);

  const customProto = Object.create(Array.prototype);
  let protoGetterCalls = 0;
  Object.defineProperty(customProto, 1, {
    configurable: true,
    get() {
      protoGetterCalls += 1;
      return -2;
    },
  });
  const shadowedByCustomProto = [-1, , -3];
  Object.setPrototypeOf(shadowedByCustomProto, customProto);
  assert.throws(
    () => countNegativeNonMultiplesOfFive(shadowedByCustomProto),
    TypeError,
  );
  assert.equal(protoGetterCalls, 0);

  Object.defineProperty(Array.prototype, 1, {
    configurable: true,
    writable: true,
    value: -2,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countNegativeNonMultiplesOfFive([-1, , -3]), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  Object.defineProperty(Object.prototype, 1, {
    configurable: true,
    writable: true,
    value: -2,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countNegativeNonMultiplesOfFive([-1, , -3]), TypeError);
  } finally {
    delete Object.prototype[1];
  }
});

test('countNegativeNonMultiplesOfFive rejects non-numbers, decimals, and non-finite numbers without coercion', () => {
  const invalidElements = [
    '-1',
    '-2',
    '-5',
    -1n,
    1n,
    true,
    false,
    null,
    undefined,
    {},
    [-1],
    new Number(-1),
    { valueOf: () => -1 },
    Symbol('-1'),
    -1.5,
    -5.1,
    1.5,
    -0.5,
    -Number.EPSILON,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const invalidElement of invalidElements) {
    assert.throws(
      () => countNegativeNonMultiplesOfFive([invalidElement]),
      TypeError,
    );
  }
});

test('countNegativeNonMultiplesOfFive reads each own index once in index order and keeps first-read value', () => {
  const reads = [];
  const counts = [0, 0, 0];
  const initialValues = [-1, -5, -2];
  const changedAfterFirstRead = [-5, -1, 'invalid'];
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

  assert.equal(countNegativeNonMultiplesOfFive(arrayWithGetters), 2);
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
      return -1;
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
      return -2;
    },
  });

  assert.throws(() => countNegativeNonMultiplesOfFive(failFastArray), TypeError);
  assert.equal(firstIndexCalls, 1);
  assert.equal(secondIndexCalls, 1);
  assert.equal(thirdIndexCalls, 0);

  let afterHoleCalls = 0;
  const holeBeforeGetter = new Array(2);
  Object.defineProperty(holeBeforeGetter, 1, {
    enumerable: true,
    get() {
      afterHoleCalls += 1;
      return -1;
    },
  });

  assert.throws(
    () => countNegativeNonMultiplesOfFive(holeBeforeGetter),
    TypeError,
  );
  assert.equal(afterHoleCalls, 0);
});

test('countNegativeNonMultiplesOfFive does not mutate input arrays', () => {
  const input = [-1, -1, 0, -0, -5, 2];
  assert.equal(countNegativeNonMultiplesOfFive(input), 2);
  assert.deepEqual(input, [-1, -1, 0, -0, -5, 2]);
  assert.equal(Object.is(input[3], -0), true);

  const frozen = Object.freeze([-1, -2, -5, 0, 3]);
  assert.equal(countNegativeNonMultiplesOfFive(frozen), 2);
});

test('existing exports keep their names, signatures, and behavior', () => {
  assert.equal(add.length, 2);
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);

  assert.equal(countPositiveMultiplesOfFive.length, 1);
  assert.equal(countPositiveMultiplesOfFive([10, 10, 0, -0, -5, 2]), 2);

  assert.equal(countNegativeMultiplesOfFive.length, 1);
  assert.equal(countNegativeMultiplesOfFive([-10, -10, 0, -0, 5, -2]), 2);

  assert.equal(countPositiveNonMultiplesOfFive.length, 1);
  assert.equal(countPositiveNonMultiplesOfFive([1, 1, 2, 0, -0, 5, -3]), 3);

  assert.equal(countNegativeNonMultiplesOfFive.length, 1);
});
