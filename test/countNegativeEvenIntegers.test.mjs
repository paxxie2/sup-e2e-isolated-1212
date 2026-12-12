import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countNegativeEvenIntegers } from '../src/math.mjs';

test('countNegativeEvenIntegers counts duplicates and excludes 0, -0, positives, and negative odds', () => {
  const result = countNegativeEvenIntegers([-4, -4, 0, -0, -5, 2]);
  assert.equal(typeof result, 'number');
  assert.equal(result, 2);
  assert.equal(countNegativeEvenIntegers([]), 0);
  assert.equal(countNegativeEvenIntegers([0, -0, 2, 4, -1, -3, 1, 3]), 0);
  assert.equal(countNegativeEvenIntegers([-2, -2, -6, -8]), 4);
});

test('countNegativeEvenIntegers respects safe integer boundaries', () => {
  assert.equal(countNegativeEvenIntegers([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(countNegativeEvenIntegers([Number.MIN_SAFE_INTEGER + 1]), 1);
  assert.equal(countNegativeEvenIntegers([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(countNegativeEvenIntegers([Number.MAX_SAFE_INTEGER - 1]), 0);
  assert.equal(
    countNegativeEvenIntegers([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER + 1,
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER - 1,
    ]),
    1,
  );

  for (const unsafe of [
    Number.MIN_SAFE_INTEGER - 1,
    Number.MAX_SAFE_INTEGER + 1,
    -9007199254740992,
    9007199254740992,
  ]) {
    assert.throws(() => countNegativeEvenIntegers([unsafe]), TypeError);
  }
});

test('countNegativeEvenIntegers throws TypeError for non-array inputs without coercion', () => {
  for (const input of [
    null,
    undefined,
    0,
    -2,
    '[-2]',
    true,
    { 0: -2, length: 1 },
    new Int32Array([-2]),
    new Set([-2]),
  ]) {
    assert.throws(() => countNegativeEvenIntegers(input), TypeError);
  }
});

test('countNegativeEvenIntegers throws TypeError for sparse arrays and prototype-shadowed holes', () => {
  assert.throws(() => countNegativeEvenIntegers(new Array(2)), TypeError);
  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNegativeEvenIntegers([-2, , -4]), TypeError);

  const deleted = [-2, -4];
  delete deleted[0];
  assert.throws(() => countNegativeEvenIntegers(deleted), TypeError);

  // eslint-disable-next-line no-sparse-arrays
  const customProtoSparse = [-2, , -4];
  Object.setPrototypeOf(
    customProtoSparse,
    Object.assign(Object.create(Array.prototype), { 1: -6 }),
  );
  assert.throws(() => countNegativeEvenIntegers(customProtoSparse), TypeError);

  // eslint-disable-next-line no-sparse-arrays
  const arrayProtoSparse = [-2, , -4];
  Object.defineProperty(Array.prototype, 1, {
    value: -6,
    configurable: true,
  });
  try {
    assert.throws(() => countNegativeEvenIntegers(arrayProtoSparse), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('countNegativeEvenIntegers throws TypeError for non-numbers, decimals, and non-finite numbers', () => {
  for (const invalid of [
    '-2',
    -2n,
    null,
    undefined,
    true,
    false,
    {},
    [-2],
    Symbol('x'),
    new Number(-2),
    -2.5,
    -0.1,
    2.5,
    -2.0001,
    NaN,
    Infinity,
    -Infinity,
  ]) {
    assert.throws(() => countNegativeEvenIntegers([invalid]), TypeError);
  }
});

test('countNegativeEvenIntegers validates sequentially and reads each own index strictly once', () => {
  const reads = [0, 0, 0];
  const initialValues = [-2, -3, -4];
  const arr = new Array(3);

  for (let i = 0; i < 3; i += 1) {
    Object.defineProperty(arr, i, {
      enumerable: true,
      configurable: true,
      get() {
        reads[i] += 1;
        return reads[i] === 1 ? initialValues[i] : -8;
      },
    });
  }

  assert.equal(countNegativeEvenIntegers(arr), 2);
  assert.deepEqual(reads, [1, 1, 1]);

  // Stops immediately at first invalid element without reading later indices
  const shortCircuitReads = [0, 0];
  const invalidSecond = new Array(3);
  Object.defineProperty(invalidSecond, 0, {
    enumerable: true,
    configurable: true,
    get() {
      shortCircuitReads[0] += 1;
      return -2;
    },
  });
  invalidSecond[1] = 'bad';
  Object.defineProperty(invalidSecond, 2, {
    enumerable: true,
    configurable: true,
    get() {
      shortCircuitReads[1] += 1;
      return -4;
    },
  });

  assert.throws(() => countNegativeEvenIntegers(invalidSecond), TypeError);
  assert.deepEqual(shortCircuitReads, [1, 0]);

  // Stops immediately at hole without reading later indices
  const holeShortCircuitReads = [0, 0];
  const holeSecond = new Array(3);
  Object.defineProperty(holeSecond, 0, {
    enumerable: true,
    configurable: true,
    get() {
      holeShortCircuitReads[0] += 1;
      return -2;
    },
  });
  Object.defineProperty(holeSecond, 2, {
    enumerable: true,
    configurable: true,
    get() {
      holeShortCircuitReads[1] += 1;
      return -4;
    },
  });

  assert.throws(() => countNegativeEvenIntegers(holeSecond), TypeError);
  assert.deepEqual(holeShortCircuitReads, [1, 0]);

  // Own index returning undefined throws TypeError and is read once
  let undefinedReads = 0;
  const ownUndefined = new Array(1);
  Object.defineProperty(ownUndefined, 0, {
    enumerable: true,
    configurable: true,
    get() {
      undefinedReads += 1;
      return undefined;
    },
  });
  assert.throws(() => countNegativeEvenIntegers(ownUndefined), TypeError);
  assert.equal(undefinedReads, 1);
});

test('countNegativeEvenIntegers does not mutate input and preserves add compatibility', () => {
  const input = [-4, -4, 0, -0, -5, 2];
  assert.equal(countNegativeEvenIntegers(input), 2);
  assert.equal(input.length, 6);
  assert.deepEqual(input, [-4, -4, 0, -0, -5, 2]);
  assert.ok(Object.is(input[2], 0));
  assert.ok(Object.is(input[3], -0));

  const frozen = Object.freeze([-4, -2, 0, -1]);
  assert.equal(countNegativeEvenIntegers(frozen), 2);

  assert.equal(add(-3, 2), -1);
});
