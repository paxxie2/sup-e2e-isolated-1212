import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveEvenIntegers } from '../src/math.mjs';

test('retains add export alongside countPositiveEvenIntegers', () => {
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
});

test('counts strictly positive even integers including duplicates', () => {
  assert.equal(countPositiveEvenIntegers([2, 2, 0, 5, -4]), 2);
  assert.equal(countPositiveEvenIntegers([]), 0);
  assert.equal(countPositiveEvenIntegers([2, 2, 2, 4, 4]), 5);
  assert.equal(countPositiveEvenIntegers([0, -0, -2, -4, -1, -3, 1, 3, 5]), 0);
  assert.equal(countPositiveEvenIntegers([-6, -1, -0, 0, 1, 2, 3, 4, 4, 100]), 4);
});

test('handles safe integer boundaries accurately', () => {
  assert.equal(countPositiveEvenIntegers([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countPositiveEvenIntegers([Number.MAX_SAFE_INTEGER - 1]), 1);
  assert.equal(countPositiveEvenIntegers([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countPositiveEvenIntegers([Number.MIN_SAFE_INTEGER + 1]), 0);
  assert.equal(
    countPositiveEvenIntegers([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      -0,
      0,
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER - 1,
      Number.MAX_SAFE_INTEGER - 1,
    ]),
    2,
  );

  for (const unsafe of [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MAX_SAFE_INTEGER + 3,
    Number.MIN_SAFE_INTEGER - 1,
    Number.MIN_SAFE_INTEGER - 3,
  ]) {
    assert.throws(() => countPositiveEvenIntegers([unsafe]), TypeError);
  }
});

test('rejects non-array inputs with TypeError', () => {
  const nonArrays = [
    null,
    undefined,
    2,
    '2',
    true,
    false,
    2n,
    { 0: 2, length: 1 },
    new Int32Array([2, 4]),
    new Set([2, 4]),
    Object.create(Array.prototype),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countPositiveEvenIntegers(input), TypeError);
  }
});

test('rejects sparse arrays and prototype-shadowed holes with TypeError', () => {
  const literalSparse = [2, , 4];
  assert.throws(() => countPositiveEvenIntegers(literalSparse), TypeError);

  const constructedSparse = new Array(2);
  assert.throws(() => countPositiveEvenIntegers(constructedSparse), TypeError);

  const deletedSparse = [2, 4];
  delete deletedSparse[1];
  assert.throws(() => countPositiveEvenIntegers(deletedSparse), TypeError);

  const customProto = Object.create(Array.prototype);
  customProto[1] = 2;
  const shadowed = [4, , 6];
  Object.setPrototypeOf(shadowed, customProto);
  assert.equal(shadowed[1], 2);
  assert.throws(() => countPositiveEvenIntegers(shadowed), TypeError);

  let protoGetterCalls = 0;
  const getterProto = Object.create(Array.prototype);
  Object.defineProperty(getterProto, 1, {
    enumerable: true,
    configurable: true,
    get() {
      protoGetterCalls += 1;
      return 2;
    },
  });
  const shadowedByGetter = [4, , 6];
  Object.setPrototypeOf(shadowedByGetter, getterProto);
  assert.throws(() => countPositiveEvenIntegers(shadowedByGetter), TypeError);
  assert.equal(protoGetterCalls, 0);
});

test('rejects non-number, decimal, and non-finite elements without coercion', () => {
  let valueOfCalls = 0;
  const coercibleObject = {
    valueOf() {
      valueOfCalls += 1;
      return 2;
    },
  };

  const invalidElements = [
    '2',
    '',
    true,
    false,
    null,
    undefined,
    2n,
    new Number(2),
    coercibleObject,
    Symbol('2'),
    [],
    2.5,
    -2.5,
    0.1,
    Number.EPSILON,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countPositiveEvenIntegers([2, element]), TypeError);
  }

  assert.equal(valueOfCalls, 0);
});

test('reads each own getter index once in order and computes with that read value', () => {
  const values = [0, 0, 0];
  const readOrder = [];
  const readCounts = [0, 0, 0];

  Object.defineProperty(values, 0, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(0);
      readCounts[0] += 1;
      return readCounts[0] === 1 ? 2 : 3;
    },
  });
  Object.defineProperty(values, 1, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(1);
      readCounts[1] += 1;
      return readCounts[1] === 1 ? 1 : 2;
    },
  });
  Object.defineProperty(values, 2, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(2);
      readCounts[2] += 1;
      return readCounts[2] === 1 ? 4 : Number.NaN;
    },
  });

  assert.equal(countPositiveEvenIntegers(values), 2);
  assert.deepEqual(readOrder, [0, 1, 2]);
  assert.deepEqual(readCounts, [1, 1, 1]);
});

test('validates elements sequentially by index and stops at the first error', () => {
  const values = [0, 0, 0];
  const readOrder = [];
  const readCounts = [0, 0, 0];

  Object.defineProperty(values, 0, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(0);
      readCounts[0] += 1;
      return 2;
    },
  });
  Object.defineProperty(values, 1, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(1);
      readCounts[1] += 1;
      return '2';
    },
  });
  Object.defineProperty(values, 2, {
    enumerable: true,
    configurable: true,
    get() {
      readOrder.push(2);
      readCounts[2] += 1;
      return 4;
    },
  });

  assert.throws(() => countPositiveEvenIntegers(values), TypeError);
  assert.deepEqual(readOrder, [0, 1]);
  assert.deepEqual(readCounts, [1, 1, 0]);

  const holeBeforeGetter = [, 0];
  let trailingReads = 0;
  Object.defineProperty(holeBeforeGetter, 1, {
    enumerable: true,
    configurable: true,
    get() {
      trailingReads += 1;
      return 2;
    },
  });

  assert.throws(() => countPositiveEvenIntegers(holeBeforeGetter), TypeError);
  assert.equal(trailingReads, 0);
});

test('does not mutate the input array', () => {
  const input = [2, 2, -0, 0, 5, -4];
  const snapshot = [2, 2, -0, 0, 5, -4];

  assert.equal(countPositiveEvenIntegers(input), 2);
  assert.deepEqual(input, snapshot);
  assert.equal(Object.is(input[2], -0), true);

  const frozen = Object.freeze([2, 2, 0, 5, -4]);
  assert.equal(countPositiveEvenIntegers(frozen), 2);
});
