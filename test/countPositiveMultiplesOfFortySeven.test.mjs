import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveMultiplesOfFortySeven } from '../src/math.mjs';

test('counts positive multiples of 47 including duplicates and excludes 0, -0, negatives, and non-multiples', () => {
  const exampleResult = countPositiveMultiplesOfFortySeven([94, 94, 0, -0, -47, 2]);
  assert.equal(typeof exampleResult, 'number');
  assert.equal(exampleResult, 2);

  assert.equal(countPositiveMultiplesOfFortySeven([47, 47, 94, 141, 47]), 5);
  assert.equal(countPositiveMultiplesOfFortySeven([]), 0);
  assert.equal(countPositiveMultiplesOfFortySeven([0, -0, -47, -94, 1, 46, 48, 93, 95]), 0);
});

test('handles safe integer boundaries and rejects unsafe integers', () => {
  const maxSafeMultiple = Number.MAX_SAFE_INTEGER - (Number.MAX_SAFE_INTEGER % 47);

  assert.equal(
    countPositiveMultiplesOfFortySeven([
      Number.MAX_SAFE_INTEGER,
      maxSafeMultiple,
      Number.MIN_SAFE_INTEGER,
      -maxSafeMultiple,
    ]),
    1,
  );

  assert.throws(() => countPositiveMultiplesOfFortySeven([Number.MAX_SAFE_INTEGER + 1]), TypeError);
  assert.throws(() => countPositiveMultiplesOfFortySeven([Number.MIN_SAFE_INTEGER - 1]), TypeError);
});

test('throws TypeError on non-array inputs', () => {
  const nonArrays = [
    undefined,
    null,
    47,
    '47',
    true,
    {},
    { 0: 47, length: 1 },
    new Int32Array([47]),
    new Set([47]),
  ];

  for (const input of nonArrays) {
    assert.throws(() => countPositiveMultiplesOfFortySeven(input), TypeError);
  }

  assert.throws(() => countPositiveMultiplesOfFortySeven(), TypeError);
});

test('throws TypeError on sparse arrays including holes shadowed by Array.prototype properties', () => {
  assert.throws(() => countPositiveMultiplesOfFortySeven(new Array(1)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfFortySeven([, 47]), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfFortySeven([47, , 94]), TypeError);

  Object.defineProperty(Array.prototype, 0, {
    value: 47,
    configurable: true,
    writable: true,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countPositiveMultiplesOfFortySeven([, 47]), TypeError);
  } finally {
    delete Array.prototype[0];
  }

  let prototypeReads = 0;
  Object.defineProperty(Array.prototype, 0, {
    configurable: true,
    get() {
      prototypeReads += 1;
      return 47;
    },
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countPositiveMultiplesOfFortySeven([, 47]), TypeError);
    assert.equal(prototypeReads, 0);
  } finally {
    delete Array.prototype[0];
  }
});

test('throws TypeError on non-number, decimal, and non-finite elements without type coercion', () => {
  const coercionTrap = {
    valueOf() {
      throw new Error('coerced');
    },
    toString() {
      throw new Error('coerced');
    },
  };

  const invalidElements = [
    '47',
    47n,
    true,
    false,
    null,
    undefined,
    {},
    [],
    new Number(47),
    Symbol('47'),
    coercionTrap,
    47.5,
    0.5,
    -47.5,
    47.000001,
    NaN,
    Infinity,
    -Infinity,
  ];

  for (const element of invalidElements) {
    assert.throws(() => countPositiveMultiplesOfFortySeven([element]), TypeError);
  }
});

test('validates elements in index order and reads each own index only once', () => {
  const reads = [0, 0, 0];
  const values = [];

  Object.defineProperty(values, 0, {
    enumerable: true,
    get() {
      reads[0] += 1;
      return reads[0] === 1 ? 94 : 1;
    },
  });
  Object.defineProperty(values, 1, {
    enumerable: true,
    get() {
      reads[1] += 1;
      return reads[1] === 1 ? 1 : 47;
    },
  });
  Object.defineProperty(values, 2, {
    enumerable: true,
    get() {
      reads[2] += 1;
      return reads[2] === 1 ? 47 : 0;
    },
  });

  assert.equal(countPositiveMultiplesOfFortySeven(values), 2);
  assert.deepEqual(reads, [1, 1, 1]);

  let laterReadCount = 0;
  const invalidFirst = ['47'];
  Object.defineProperty(invalidFirst, 1, {
    enumerable: true,
    get() {
      laterReadCount += 1;
      return 47;
    },
  });
  assert.throws(() => countPositiveMultiplesOfFortySeven(invalidFirst), TypeError);
  assert.equal(laterReadCount, 0);

  let holeLaterReadCount = 0;
  const holeFirst = new Array(2);
  Object.defineProperty(holeFirst, 1, {
    enumerable: true,
    get() {
      holeLaterReadCount += 1;
      return 47;
    },
  });
  assert.throws(() => countPositiveMultiplesOfFortySeven(holeFirst), TypeError);
  assert.equal(holeLaterReadCount, 0);

  let getterZeroReads = 0;
  let getterOneReads = 0;
  const getterInvalidFirst = [];
  Object.defineProperty(getterInvalidFirst, 0, {
    enumerable: true,
    get() {
      getterZeroReads += 1;
      return NaN;
    },
  });
  Object.defineProperty(getterInvalidFirst, 1, {
    enumerable: true,
    get() {
      getterOneReads += 1;
      return 47;
    },
  });
  assert.throws(() => countPositiveMultiplesOfFortySeven(getterInvalidFirst), TypeError);
  assert.equal(getterZeroReads, 1);
  assert.equal(getterOneReads, 0);
});

test('does not mutate input arrays and accepts frozen arrays', () => {
  const input = [94, 94, 0, -0, -47, 2];
  assert.equal(countPositiveMultiplesOfFortySeven(input), 2);
  assert.deepEqual(input, [94, 94, 0, -0, -47, 2]);
  assert.ok(Object.is(input[3], -0));

  const frozen = Object.freeze([47, 94, -47, 0]);
  assert.equal(countPositiveMultiplesOfFortySeven(frozen), 2);
});

test('preserves add export name, signature, and behavior', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add.length, 2);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
  assert.equal(add(20, 27), 47);
});
