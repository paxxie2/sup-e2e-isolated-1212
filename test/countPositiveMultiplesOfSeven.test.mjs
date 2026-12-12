import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveMultiplesOfSeven } from '../src/math.mjs';

test('countPositiveMultiplesOfSeven counts positive multiples of 7 and handles edge values', () => {
  assert.equal(countPositiveMultiplesOfSeven([]), 0);
  assert.equal(countPositiveMultiplesOfSeven([14, 14, 0, -0, -7, 2]), 2);
  assert.equal(countPositiveMultiplesOfSeven([7, 7, 21, 7]), 4);
  assert.equal(countPositiveMultiplesOfSeven([0, -0, -7, -14, -1, 1, 6, 8, 13]), 0);
  assert.equal(typeof countPositiveMultiplesOfSeven([7]), 'number');
});

test('countPositiveMultiplesOfSeven handles safe integer boundaries', () => {
  const maxSafeMultiple = Number.MAX_SAFE_INTEGER - 3; // 9007199254740988
  const minSafeMultiple = Number.MIN_SAFE_INTEGER + 3; // -9007199254740988

  assert.equal(countPositiveMultiplesOfSeven([maxSafeMultiple]), 1);
  assert.equal(
    countPositiveMultiplesOfSeven([
      Number.MAX_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      minSafeMultiple,
    ]),
    0,
  );

  for (const unsafe of [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MIN_SAFE_INTEGER - 1,
    9007199254741002,
  ]) {
    assert.throws(() => countPositiveMultiplesOfSeven([unsafe]), TypeError);
  }
});

test('countPositiveMultiplesOfSeven rejects non-array inputs with TypeError', () => {
  const nonArrays = [
    null,
    undefined,
    7,
    '7',
    true,
    {},
    { 0: 7, length: 1 },
    new Set([7]),
    new Int32Array([7]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countPositiveMultiplesOfSeven(input), TypeError);
  }
});

test('countPositiveMultiplesOfSeven rejects sparse arrays and prototype-masked holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfSeven([7, , 14]), TypeError);
  assert.throws(() => countPositiveMultiplesOfSeven(new Array(1)), TypeError);

  const deletedSlot = [7, 14];
  delete deletedSlot[0];
  assert.throws(() => countPositiveMultiplesOfSeven(deletedSlot), TypeError);

  const customProto = Object.assign(Object.create(Array.prototype), { 1: 7 });
  const maskedByCustomProto = [7, , 14];
  Object.setPrototypeOf(maskedByCustomProto, customProto);
  assert.throws(() => countPositiveMultiplesOfSeven(maskedByCustomProto), TypeError);

  const maskedByArrayProto = [7, , 14];
  Object.defineProperty(Array.prototype, 1, {
    value: 7,
    configurable: true,
    writable: true,
  });
  try {
    assert.throws(() => countPositiveMultiplesOfSeven(maskedByArrayProto), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('countPositiveMultiplesOfSeven rejects non-numbers, decimals, and non-finite numbers without coercion', () => {
  let coerced = false;
  const coercible = {
    valueOf() {
      coerced = true;
      return 7;
    },
    toString() {
      coerced = true;
      return '7';
    },
  };

  const invalidElements = [
    '7',
    7n,
    true,
    false,
    null,
    undefined,
    new Number(7),
    Symbol('7'),
    [7],
    coercible,
    7.5,
    0.1,
    -7.5,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countPositiveMultiplesOfSeven([element]), TypeError);
  }
  assert.equal(coerced, false);
});

test('countPositiveMultiplesOfSeven reads each own index once in sequential order', () => {
  const reads = [0, 0, 0];
  const values = [];

  Object.defineProperty(values, 0, {
    enumerable: true,
    configurable: true,
    get() {
      reads[0] += 1;
      return reads[0] === 1 ? 7 : 'bad';
    },
  });
  Object.defineProperty(values, 1, {
    enumerable: true,
    configurable: true,
    get() {
      reads[1] += 1;
      return reads[1] === 1 ? 14 : 0;
    },
  });
  Object.defineProperty(values, 2, {
    enumerable: true,
    configurable: true,
    get() {
      reads[2] += 1;
      return reads[2] === 1 ? 2 : 7;
    },
  });

  assert.equal(countPositiveMultiplesOfSeven(values), 2);
  assert.deepEqual(reads, [1, 1, 1]);

  const failOrderReads = [0, 0, 0];
  const failOrderValues = [];
  Object.defineProperty(failOrderValues, 0, {
    enumerable: true,
    configurable: true,
    get() {
      failOrderReads[0] += 1;
      return 7;
    },
  });
  Object.defineProperty(failOrderValues, 1, {
    enumerable: true,
    configurable: true,
    get() {
      failOrderReads[1] += 1;
      return '7';
    },
  });
  Object.defineProperty(failOrderValues, 2, {
    enumerable: true,
    configurable: true,
    get() {
      failOrderReads[2] += 1;
      return 14;
    },
  });

  assert.throws(() => countPositiveMultiplesOfSeven(failOrderValues), TypeError);
  assert.deepEqual(failOrderReads, [1, 1, 0]);

  let holeLaterReadCount = 0;
  const holeBeforeGetter = new Array(2);
  Object.defineProperty(holeBeforeGetter, 1, {
    enumerable: true,
    configurable: true,
    get() {
      holeLaterReadCount += 1;
      return 7;
    },
  });

  assert.throws(() => countPositiveMultiplesOfSeven(holeBeforeGetter), TypeError);
  assert.equal(holeLaterReadCount, 0);
});

test('countPositiveMultiplesOfSeven does not mutate input arrays', () => {
  const input = [14, 0, -7, 3, 21];
  const snapshot = [...input];
  assert.equal(countPositiveMultiplesOfSeven(input), 2);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([7, 14, 0, -7, 3]);
  assert.equal(countPositiveMultiplesOfSeven(frozen), 2);

  const invalid = [7, 'bad', 14];
  const invalidSnapshot = [...invalid];
  assert.throws(() => countPositiveMultiplesOfSeven(invalid), TypeError);
  assert.deepEqual(invalid, invalidSnapshot);
});

test('add remains exported and compatible', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
});
