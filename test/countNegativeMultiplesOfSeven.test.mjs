import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfSeven,
  countPositiveMultiplesOfSeven,
} from '../src/math.mjs';

test('countNegativeMultiplesOfSeven counts negative multiples of 7 and handles edge values', () => {
  assert.equal(countNegativeMultiplesOfSeven([]), 0);
  assert.equal(countNegativeMultiplesOfSeven([-14, -14, 0, -0, 7, -2]), 2);
  assert.equal(countNegativeMultiplesOfSeven([-7, -7, -21, -7]), 4);
  assert.equal(countNegativeMultiplesOfSeven([0, -0, 7, 14, 1, -1, -6, -8, -13]), 0);
  assert.equal(typeof countNegativeMultiplesOfSeven([-7]), 'number');
});

test('countNegativeMultiplesOfSeven handles safe integer boundaries', () => {
  const minSafeMultiple = Number.MIN_SAFE_INTEGER + 3; // -9007199254740988
  const maxSafeMultiple = Number.MAX_SAFE_INTEGER - 3; // 9007199254740988

  assert.equal(countNegativeMultiplesOfSeven([minSafeMultiple]), 1);
  assert.equal(
    countNegativeMultiplesOfSeven([
      Number.MIN_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
      maxSafeMultiple,
    ]),
    0,
  );

  for (const unsafe of [
    Number.MIN_SAFE_INTEGER - 1,
    Number.MAX_SAFE_INTEGER + 1,
    -9007199254741002,
    9007199254741002,
  ]) {
    assert.throws(() => countNegativeMultiplesOfSeven([unsafe]), TypeError);
  }
});

test('countNegativeMultiplesOfSeven rejects non-array inputs with TypeError', () => {
  const nonArrays = [
    null,
    undefined,
    -7,
    '-7',
    true,
    {},
    { 0: -7, length: 1 },
    new Set([-7]),
    new Int32Array([-7]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countNegativeMultiplesOfSeven(input), TypeError);
  }
});

test('countNegativeMultiplesOfSeven rejects sparse arrays and prototype-masked holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNegativeMultiplesOfSeven([-7, , -14]), TypeError);
  assert.throws(() => countNegativeMultiplesOfSeven(new Array(1)), TypeError);

  const deletedSlot = [-7, -14];
  delete deletedSlot[0];
  assert.throws(() => countNegativeMultiplesOfSeven(deletedSlot), TypeError);

  const customProto = Object.assign(Object.create(Array.prototype), { 1: -7 });
  const maskedByCustomProto = [-7, , -14];
  Object.setPrototypeOf(maskedByCustomProto, customProto);
  assert.throws(() => countNegativeMultiplesOfSeven(maskedByCustomProto), TypeError);

  const maskedByArrayProto = [-7, , -14];
  Object.defineProperty(Array.prototype, 1, {
    value: -7,
    configurable: true,
    writable: true,
  });
  try {
    assert.throws(() => countNegativeMultiplesOfSeven(maskedByArrayProto), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('countNegativeMultiplesOfSeven rejects non-numbers, decimals, and non-finite numbers without coercion', () => {
  let coerced = false;
  const coercible = {
    valueOf() {
      coerced = true;
      return -7;
    },
    toString() {
      coerced = true;
      return '-7';
    },
  };

  const invalidElements = [
    '-7',
    -7n,
    true,
    false,
    null,
    undefined,
    new Number(-7),
    Symbol('-7'),
    [-7],
    coercible,
    -7.5,
    -0.1,
    7.5,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countNegativeMultiplesOfSeven([element]), TypeError);
  }
  assert.equal(coerced, false);
});

test('countNegativeMultiplesOfSeven reads each own index once in sequential order', () => {
  const reads = [0, 0, 0];
  const values = [];

  Object.defineProperty(values, 0, {
    enumerable: true,
    configurable: true,
    get() {
      reads[0] += 1;
      return reads[0] === 1 ? -7 : 'bad';
    },
  });
  Object.defineProperty(values, 1, {
    enumerable: true,
    configurable: true,
    get() {
      reads[1] += 1;
      return reads[1] === 1 ? -14 : 0;
    },
  });
  Object.defineProperty(values, 2, {
    enumerable: true,
    configurable: true,
    get() {
      reads[2] += 1;
      return reads[2] === 1 ? -2 : -7;
    },
  });

  assert.equal(countNegativeMultiplesOfSeven(values), 2);
  assert.deepEqual(reads, [1, 1, 1]);

  const failOrderReads = [0, 0, 0];
  const failOrderValues = [];
  Object.defineProperty(failOrderValues, 0, {
    enumerable: true,
    configurable: true,
    get() {
      failOrderReads[0] += 1;
      return -7;
    },
  });
  Object.defineProperty(failOrderValues, 1, {
    enumerable: true,
    configurable: true,
    get() {
      failOrderReads[1] += 1;
      return '-7';
    },
  });
  Object.defineProperty(failOrderValues, 2, {
    enumerable: true,
    configurable: true,
    get() {
      failOrderReads[2] += 1;
      return -14;
    },
  });

  assert.throws(() => countNegativeMultiplesOfSeven(failOrderValues), TypeError);
  assert.deepEqual(failOrderReads, [1, 1, 0]);

  let holeLaterReadCount = 0;
  const holeBeforeGetter = new Array(2);
  Object.defineProperty(holeBeforeGetter, 1, {
    enumerable: true,
    configurable: true,
    get() {
      holeLaterReadCount += 1;
      return -7;
    },
  });

  assert.throws(() => countNegativeMultiplesOfSeven(holeBeforeGetter), TypeError);
  assert.equal(holeLaterReadCount, 0);
});

test('countNegativeMultiplesOfSeven does not mutate input arrays', () => {
  const input = [-14, 0, 7, -3, -21];
  const snapshot = [...input];
  assert.equal(countNegativeMultiplesOfSeven(input), 2);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([-7, -14, 0, 7, -3]);
  assert.equal(countNegativeMultiplesOfSeven(frozen), 2);

  const invalid = [-7, 'bad', -14];
  const invalidSnapshot = [...invalid];
  assert.throws(() => countNegativeMultiplesOfSeven(invalid), TypeError);
  assert.deepEqual(invalid, invalidSnapshot);
});

test('existing math exports remain compatible', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);

  assert.equal(typeof countPositiveMultiplesOfSeven, 'function');
  assert.equal(countPositiveMultiplesOfSeven([14, 14, 0, -0, -7, 2]), 2);
});
