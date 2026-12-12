import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countNegativeOddIntegers } from '../src/math.mjs';

test('counts negative odd integers including duplicates and ignores 0, -0, positives, and negative evens', () => {
  assert.equal(countNegativeOddIntegers([-3, -3, 0, 5, -2]), 2);
  assert.equal(countNegativeOddIntegers([]), 0);
  assert.equal(countNegativeOddIntegers([0, -0, 1, 2, 3, -2, -4, -100]), 0);
  assert.equal(countNegativeOddIntegers([-1, -1, -3, -5, -7]), 5);
});

test('handles safe integer boundaries accurately', () => {
  assert.equal(countNegativeOddIntegers([Number.MIN_SAFE_INTEGER]), 1);
  assert.equal(countNegativeOddIntegers([Number.MIN_SAFE_INTEGER + 1]), 0);
  assert.equal(countNegativeOddIntegers([Number.MIN_SAFE_INTEGER + 2]), 1);
  assert.equal(countNegativeOddIntegers([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(
    countNegativeOddIntegers([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      Number.MAX_SAFE_INTEGER,
      -1,
      0,
      -0,
    ]),
    2,
  );

  assert.throws(
    () => countNegativeOddIntegers([Number.MIN_SAFE_INTEGER - 1]),
    TypeError,
  );
  assert.throws(
    () => countNegativeOddIntegers([Number.MAX_SAFE_INTEGER + 1]),
    TypeError,
  );
  assert.throws(() => countNegativeOddIntegers([-1e20]), TypeError);
  assert.throws(() => countNegativeOddIntegers([1e20]), TypeError);
});

test('throws TypeError for non-array inputs', () => {
  const nonArrays = [
    undefined,
    null,
    -3,
    '-3',
    true,
    false,
    {},
    { 0: -3, length: 1 },
    new Int32Array([-3, -1]),
    new Set([-3]),
    Object.create(Array.prototype),
  ];

  assert.throws(() => countNegativeOddIntegers(), TypeError);
  for (const input of nonArrays) {
    assert.throws(() => countNegativeOddIntegers(input), TypeError);
  }
});

test('throws TypeError for sparse arrays and holes shadowed by prototype properties', () => {
  assert.throws(() => countNegativeOddIntegers(new Array(1)), TypeError);
  assert.throws(() => countNegativeOddIntegers([-3, , -1]), TypeError);

  const deleted = [-3, -1];
  delete deleted[1];
  assert.throws(() => countNegativeOddIntegers(deleted), TypeError);

  // Hole shadowed by custom prototype property (including getter that must not be triggered)
  let protoGetterCalls = 0;
  const customProto = Object.create(Array.prototype);
  Object.defineProperty(customProto, 1, {
    get() {
      protoGetterCalls += 1;
      return -3;
    },
    configurable: true,
    enumerable: true,
  });
  const shadowedCustom = new Array(2);
  shadowedCustom[0] = -1;
  Object.setPrototypeOf(shadowedCustom, customProto);
  assert.throws(() => countNegativeOddIntegers(shadowedCustom), TypeError);
  assert.equal(protoGetterCalls, 0);

  // Hole shadowed by Array.prototype property
  Object.defineProperty(Array.prototype, 1, {
    value: -3,
    configurable: true,
    writable: true,
    enumerable: true,
  });
  let arrayProtoError;
  try {
    const shadowedArrayProto = [-1, , -5];
    countNegativeOddIntegers(shadowedArrayProto);
  } catch (error) {
    arrayProtoError = error;
  } finally {
    delete Array.prototype[1];
  }
  assert.ok(arrayProtoError instanceof TypeError);

  // Hole shadowed by Object.prototype property
  Object.defineProperty(Object.prototype, 0, {
    value: -3,
    configurable: true,
    writable: true,
    enumerable: true,
  });
  let objectProtoError;
  try {
    countNegativeOddIntegers(new Array(1));
  } catch (error) {
    objectProtoError = error;
  } finally {
    delete Object.prototype[0];
  }
  assert.ok(objectProtoError instanceof TypeError);
});

test('throws TypeError for non-number, fractional, and non-finite elements without coercion', () => {
  let valueOfCalls = 0;
  const coercibleObject = {
    valueOf() {
      valueOfCalls += 1;
      return -3;
    },
  };

  const invalidElements = [
    '-3',
    '-1',
    -3n,
    new Number(-3),
    coercibleObject,
    null,
    undefined,
    true,
    false,
    {},
    [-3],
    Symbol('neg-odd'),
    -1.5,
    -3.1,
    0.5,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countNegativeOddIntegers([element]), TypeError);
  }

  assert.equal(valueOfCalls, 0);
});

test('reads each own getter index only once in index order and computes using that read', () => {
  const readOrder = [];
  const readCounts = [0, 0, 0];
  const values = new Array(3);

  Object.defineProperties(values, {
    0: {
      enumerable: true,
      configurable: true,
      get() {
        readOrder.push(0);
        readCounts[0] += 1;
        return readCounts[0] === 1 ? -3 : 2;
      },
    },
    1: {
      enumerable: true,
      configurable: true,
      get() {
        readOrder.push(1);
        readCounts[1] += 1;
        return readCounts[1] === 1 ? -2 : -5;
      },
    },
    2: {
      enumerable: true,
      configurable: true,
      get() {
        readOrder.push(2);
        readCounts[2] += 1;
        return readCounts[2] === 1 ? -7 : 'invalid-second-read';
      },
    },
  });

  assert.equal(countNegativeOddIntegers(values), 2);
  assert.deepEqual(readOrder, [0, 1, 2]);
  assert.deepEqual(readCounts, [1, 1, 1]);
});

test('validates in index order and stops before reading later indices on error', () => {
  const accessed = [];
  const invalidAfterValid = new Array(3);

  Object.defineProperties(invalidAfterValid, {
    0: {
      enumerable: true,
      configurable: true,
      get() {
        accessed.push(0);
        return -3;
      },
    },
    1: {
      enumerable: true,
      configurable: true,
      get() {
        accessed.push(1);
        return -1.5;
      },
    },
    2: {
      enumerable: true,
      configurable: true,
      get() {
        accessed.push(2);
        return -5;
      },
    },
  });

  assert.throws(() => countNegativeOddIntegers(invalidAfterValid), TypeError);
  assert.deepEqual(accessed, [0, 1]);

  const holeBeforeGetter = new Array(2);
  let tailGetterCalls = 0;
  Object.defineProperty(holeBeforeGetter, 1, {
    enumerable: true,
    configurable: true,
    get() {
      tailGetterCalls += 1;
      return -3;
    },
  });

  assert.throws(() => countNegativeOddIntegers(holeBeforeGetter), TypeError);
  assert.equal(tailGetterCalls, 0);
});

test('does not mutate input arrays and preserves add export', () => {
  const input = [-3, -2, -0, 0, 5, -1];
  const snapshot = [...input];

  assert.equal(countNegativeOddIntegers(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(Object.is(input[2], -0), true);

  const frozen = Object.freeze([-9, -4, 3, -1]);
  assert.equal(countNegativeOddIntegers(frozen), 2);
  assert.deepEqual(frozen, [-9, -4, 3, -1]);

  assert.equal(add(-3, 5), 2);
});
