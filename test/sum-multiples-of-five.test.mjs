import assert from 'node:assert/strict';
import test from 'node:test';
import { add, sumMultiplesOfFive } from '../src/math.mjs';

test('preserves add export', () => {
  assert.equal(add(2, 3), 5);
  assert.equal(add(-4, 4), 0);
});

test('sums positive, negative, zero, and duplicate multiples of five', () => {
  assert.equal(sumMultiplesOfFive([5, 10, 3, 15]), 30);
  assert.equal(sumMultiplesOfFive([-5, -15, -1, 10]), -10);
  assert.equal(sumMultiplesOfFive([-5, 5]), 0);
  assert.equal(sumMultiplesOfFive([0, -0, 5]), 5);
  assert.equal(Object.is(sumMultiplesOfFive([-0]), 0), true);
  assert.equal(sumMultiplesOfFive([0, 0]), 0);
  assert.equal(sumMultiplesOfFive([5, 5, -5, 10, 10, 0, 0]), 25);
});

test('returns 0 for empty arrays and arrays with no multiples of five', () => {
  assert.equal(sumMultiplesOfFive([]), 0);
  assert.equal(sumMultiplesOfFive([1, 2, 3, 4, -1, -2, -3, -4]), 0);
});

test('throws TypeError for sparse arrays and prototype-shadowed holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => sumMultiplesOfFive([5, , 10]), TypeError);
  assert.throws(() => sumMultiplesOfFive(new Array(2)), TypeError);
  assert.throws(() => sumMultiplesOfFive(new Array(2 ** 32 - 1)), TypeError);

  const deleted = [5, 10];
  delete deleted[1];
  assert.throws(() => sumMultiplesOfFive(deleted), TypeError);

  try {
    Object.defineProperty(Array.prototype, 1, {
      value: 5,
      configurable: true,
      writable: true,
      enumerable: true,
    });
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => sumMultiplesOfFive([10, , 15]), TypeError);
  } finally {
    delete Array.prototype[1];
  }

  let protoGetterCalled = 0;
  try {
    Object.defineProperty(Array.prototype, 1, {
      configurable: true,
      get() {
        protoGetterCalled += 1;
        return 5;
      },
    });
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => sumMultiplesOfFive([10, , 15]), TypeError);
    assert.equal(protoGetterCalled, 0);
  } finally {
    delete Array.prototype[1];
  }
});

test('throws TypeError for non-arrays and invalid element types', () => {
  const nonArrays = [
    null,
    undefined,
    5,
    '5',
    true,
    {},
    { 0: 5, length: 1 },
    new Int32Array([5]),
    new Set([5]),
  ];
  for (const input of nonArrays) {
    assert.throws(() => sumMultiplesOfFive(input), TypeError);
  }

  const invalidElements = [
    ['5'],
    [true],
    [false],
    [null],
    [undefined],
    [5n],
    [Symbol('5')],
    [{}],
    [[5]],
    [new Number(5)],
    [5.5],
    [0.1],
    [-5.25],
    [Number.NaN],
    [Number.POSITIVE_INFINITY],
    [Number.NEGATIVE_INFINITY],
    [5, 10, '15'],
  ];
  for (const input of invalidElements) {
    assert.throws(() => sumMultiplesOfFive(input), TypeError);
  }
});

test('handles safe integer boundaries and original-order JS number summation', () => {
  assert.equal(sumMultiplesOfFive([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(sumMultiplesOfFive([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(sumMultiplesOfFive([Number.MAX_SAFE_INTEGER - 1]), Number.MAX_SAFE_INTEGER - 1);
  assert.equal(sumMultiplesOfFive([Number.MIN_SAFE_INTEGER + 1]), Number.MIN_SAFE_INTEGER + 1);
  assert.equal(
    sumMultiplesOfFive([Number.MAX_SAFE_INTEGER - 1, Number.MIN_SAFE_INTEGER + 1]),
    0,
  );

  const large = Number.MAX_SAFE_INTEGER - 1;
  const expectedOrderSum = (large + 5) + (-large);
  assert.equal(sumMultiplesOfFive([large, 5, -large]), expectedOrderSum);

  assert.throws(() => sumMultiplesOfFive([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => sumMultiplesOfFive([Number.MIN_SAFE_INTEGER - 1]), TypeError);
});

test('does not mutate input arrays and works on frozen arrays', () => {
  const input = [5, 10, 3, -5, 0];
  const snapshot = [...input];
  assert.equal(sumMultiplesOfFive(input), 10);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, snapshot.length);

  const frozen = Object.freeze([5, 10, 3, -5]);
  assert.equal(sumMultiplesOfFive(frozen), 10);
});

test('reads own getter index once and uses the first safe integer value', () => {
  let reads = 0;
  const arr = [0, 5];
  Object.defineProperty(arr, 0, {
    configurable: true,
    enumerable: true,
    get() {
      reads += 1;
      return reads === 1 ? 10 : '10';
    },
  });

  assert.equal(sumMultiplesOfFive(arr), 15);
  assert.equal(reads, 1);

  let nonMultipleReads = 0;
  const nonMultipleArr = [0];
  Object.defineProperty(nonMultipleArr, 0, {
    configurable: true,
    enumerable: true,
    get() {
      nonMultipleReads += 1;
      return nonMultipleReads === 1 ? 7 : '7';
    },
  });

  assert.equal(sumMultiplesOfFive(nonMultipleArr), 0);
  assert.equal(nonMultipleReads, 1);
});
