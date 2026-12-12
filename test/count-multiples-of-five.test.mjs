import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countMultiplesOfFive, sumMultiplesOfFive } from '../src/math.mjs';

test('preserves add and sumMultiplesOfFive exports', () => {
  assert.equal(add(2, 3), 5);
  assert.equal(sumMultiplesOfFive([5, -5, 10, 3]), 10);
});

test('counts positive, negative, zero, and duplicate multiples of five', () => {
  assert.equal(countMultiplesOfFive([5, 10, 3, 15]), 3);
  assert.equal(countMultiplesOfFive([-5, -15, -1, 10]), 3);
  assert.equal(countMultiplesOfFive([0, -0, 5]), 3);
  assert.equal(countMultiplesOfFive([-0]), 1);
  assert.equal(countMultiplesOfFive([0, 0]), 2);
  assert.equal(countMultiplesOfFive([5, 5, -5, -5, 10, 10, 0, 0, 1, -2]), 8);
});

test('returns 0 for empty arrays and arrays with no multiples of five', () => {
  assert.equal(countMultiplesOfFive([]), 0);
  assert.equal(countMultiplesOfFive([1, 2, 3, 4, -1, -2, -3, -4]), 0);
});

test('throws TypeError for sparse arrays and prototype-shadowed holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countMultiplesOfFive([5, , 10]), TypeError);
  assert.throws(() => countMultiplesOfFive(new Array(2)), TypeError);
  assert.throws(() => countMultiplesOfFive(new Array(2 ** 32 - 1)), TypeError);

  const deleted = [5, 10];
  delete deleted[1];
  assert.throws(() => countMultiplesOfFive(deleted), TypeError);

  try {
    Object.defineProperty(Array.prototype, 1, {
      value: 5,
      configurable: true,
      writable: true,
      enumerable: true,
    });
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countMultiplesOfFive([10, , 15]), TypeError);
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
    assert.throws(() => countMultiplesOfFive([10, , 15]), TypeError);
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
    assert.throws(() => countMultiplesOfFive(input), TypeError);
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
    assert.throws(() => countMultiplesOfFive(input), TypeError);
  }
});

test('handles safe integer boundaries', () => {
  assert.equal(countMultiplesOfFive([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countMultiplesOfFive([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countMultiplesOfFive([Number.MAX_SAFE_INTEGER - 1]), 1);
  assert.equal(countMultiplesOfFive([Number.MIN_SAFE_INTEGER + 1]), 1);
  assert.equal(
    countMultiplesOfFive([Number.MAX_SAFE_INTEGER - 1, Number.MIN_SAFE_INTEGER + 1]),
    2,
  );

  assert.throws(() => countMultiplesOfFive([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => countMultiplesOfFive([Number.MIN_SAFE_INTEGER - 1]), TypeError);
});

test('does not mutate input arrays and works on frozen arrays', () => {
  const input = [5, 10, 3, -5, 0];
  const snapshot = [...input];
  assert.equal(countMultiplesOfFive(input), 4);
  assert.deepEqual(input, snapshot);
  assert.equal(input.length, snapshot.length);

  const frozen = Object.freeze([5, 10, 3, -5]);
  assert.equal(countMultiplesOfFive(frozen), 3);
});

test('reads own getter index once and uses the first read value', () => {
  let readsA = 0;
  const arrA = [0, 5];
  Object.defineProperty(arrA, 0, {
    configurable: true,
    enumerable: true,
    get() {
      readsA += 1;
      return readsA === 1 ? 10 : '10';
    },
  });
  assert.equal(countMultiplesOfFive(arrA), 2);
  assert.equal(readsA, 1);

  let readsB = 0;
  const arrB = [0];
  Object.defineProperty(arrB, 0, {
    configurable: true,
    enumerable: true,
    get() {
      readsB += 1;
      return readsB === 1 ? 10 : 7;
    },
  });
  assert.equal(countMultiplesOfFive(arrB), 1);
  assert.equal(readsB, 1);

  let readsC = 0;
  const arrC = [0];
  Object.defineProperty(arrC, 0, {
    configurable: true,
    enumerable: true,
    get() {
      readsC += 1;
      return readsC === 1 ? 7 : 5;
    },
  });
  assert.equal(countMultiplesOfFive(arrC), 0);
  assert.equal(readsC, 1);

  let readsD = 0;
  const arrD = [0, 'x'];
  Object.defineProperty(arrD, 0, {
    configurable: true,
    enumerable: true,
    get() {
      readsD += 1;
      return readsD === 1 ? 5 : '5';
    },
  });
  assert.throws(() => countMultiplesOfFive(arrD), TypeError);
  assert.equal(readsD, 1);
});
