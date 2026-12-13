import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfThirteen,
  countNegativeNonMultiplesOfThirteen,
  countPositiveMultiplesOfThirteen,
  countPositiveNonMultiplesOfThirteen,
} from '../src/math.mjs';

test('countNegativeNonMultiplesOfThirteen counts strictly negative non-multiples of 13 including duplicates', () => {
  const result = countNegativeNonMultiplesOfThirteen([-1, -1, -2, -13, -26, 0, -0, 1, 13]);
  assert.equal(typeof result, 'number');
  assert.equal(result, 3);

  assert.equal(countNegativeNonMultiplesOfThirteen([]), 0);
  assert.equal(countNegativeNonMultiplesOfThirteen([-1, -1, -12, -14, -14]), 5);
  assert.equal(
    countNegativeNonMultiplesOfThirteen([0, -0, -13, -26, -39, 1, 2, 13, 26]),
    0,
  );
});

test('countNegativeNonMultiplesOfThirteen handles safe integer boundaries and rejects unsafe integers', () => {
  assert.equal(countNegativeNonMultiplesOfThirteen([Number.MIN_SAFE_INTEGER]), 1);

  const minSafeMultiple = Number.MIN_SAFE_INTEGER + 5;
  assert.equal(minSafeMultiple, -9007199254740986);
  assert.equal(countNegativeNonMultiplesOfThirteen([minSafeMultiple]), 0);

  assert.equal(
    countNegativeNonMultiplesOfThirteen([
      Number.MIN_SAFE_INTEGER + 4,
      Number.MIN_SAFE_INTEGER + 6,
    ]),
    2,
  );

  assert.equal(
    countNegativeNonMultiplesOfThirteen([
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER - 5,
    ]),
    0,
  );

  for (const unsafe of [
    Number.MIN_SAFE_INTEGER - 1,
    Number.MAX_SAFE_INTEGER + 1,
    -9007199254741012,
    9007199254741012,
  ]) {
    assert.throws(() => countNegativeNonMultiplesOfThirteen([unsafe]), TypeError);
  }
});

test('countNegativeNonMultiplesOfThirteen throws TypeError on non-arrays and sparse holes', () => {
  for (const invalidInput of [
    undefined,
    null,
    -1,
    '-1',
    true,
    {},
    { 0: -1, length: 1 },
    new Int32Array([-1]),
    new Set([-1]),
  ]) {
    assert.throws(() => countNegativeNonMultiplesOfThirteen(invalidInput), TypeError);
  }

  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNegativeNonMultiplesOfThirteen([-1, , -2]), TypeError);
  assert.throws(() => countNegativeNonMultiplesOfThirteen(new Array(1)), TypeError);

  const deletedElementArray = [-1, -2];
  delete deletedElementArray[1];
  assert.throws(() => countNegativeNonMultiplesOfThirteen(deletedElementArray), TypeError);

  Object.defineProperty(Array.prototype, 1, {
    value: -1,
    configurable: true,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countNegativeNonMultiplesOfThirteen([-2, , -3]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('countNegativeNonMultiplesOfThirteen throws TypeError on non-numbers, floats, and non-finite numbers without coercion', () => {
  for (const invalidElement of [
    '-1',
    '-13',
    -1n,
    true,
    false,
    null,
    undefined,
    {},
    [-1],
    new Number(-1),
    Symbol('-1'),
    -1.5,
    -13.5,
    1.5,
    -0.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]) {
    assert.throws(() => countNegativeNonMultiplesOfThirteen([invalidElement]), TypeError);
  }
});

test('countNegativeNonMultiplesOfThirteen reads each own index once in sequential order', () => {
  let reads0 = 0;
  let reads1 = 0;
  let reads2 = 0;
  const arr = [];

  Object.defineProperty(arr, 0, {
    enumerable: true,
    get() {
      reads0 += 1;
      return reads0 === 1 ? -1 : -13;
    },
  });
  Object.defineProperty(arr, 1, {
    enumerable: true,
    get() {
      reads1 += 1;
      return reads1 === 1 ? -2 : 'bad';
    },
  });
  Object.defineProperty(arr, 2, {
    enumerable: true,
    get() {
      reads2 += 1;
      return reads2 === 1 ? -13 : -5;
    },
  });

  assert.equal(countNegativeNonMultiplesOfThirteen(arr), 2);
  assert.equal(reads0, 1);
  assert.equal(reads1, 1);
  assert.equal(reads2, 1);

  let seqReads0 = 0;
  let seqReads2 = 0;
  const failFastArr = [];
  Object.defineProperty(failFastArr, 0, {
    enumerable: true,
    get() {
      seqReads0 += 1;
      return -1;
    },
  });
  failFastArr[1] = '-1';
  Object.defineProperty(failFastArr, 2, {
    enumerable: true,
    get() {
      seqReads2 += 1;
      return -2;
    },
  });

  assert.throws(() => countNegativeNonMultiplesOfThirteen(failFastArr), TypeError);
  assert.equal(seqReads0, 1);
  assert.equal(seqReads2, 0);

  let invalidGetterReads = 0;
  const invalidGetterArr = [];
  Object.defineProperty(invalidGetterArr, 0, {
    enumerable: true,
    get() {
      invalidGetterReads += 1;
      return invalidGetterReads === 1 ? -1.5 : -1;
    },
  });

  assert.throws(() => countNegativeNonMultiplesOfThirteen(invalidGetterArr), TypeError);
  assert.equal(invalidGetterReads, 1);
});

test('countNegativeNonMultiplesOfThirteen does not mutate input arrays and preserves existing exports', () => {
  const validInput = [-1, 0, 13, -13, -27];
  const validSnapshot = [...validInput];
  assert.equal(countNegativeNonMultiplesOfThirteen(validInput), 2);
  assert.deepEqual(validInput, validSnapshot);
  assert.equal(validInput.length, 5);

  const frozenInput = Object.freeze([-1, -2, -13, 0, 5]);
  assert.equal(countNegativeNonMultiplesOfThirteen(frozenInput), 2);

  const invalidInput = [-1, 'bad', -2];
  const invalidSnapshot = [...invalidInput];
  assert.throws(() => countNegativeNonMultiplesOfThirteen(invalidInput), TypeError);
  assert.deepEqual(invalidInput, invalidSnapshot);
  assert.equal(invalidInput.length, 3);

  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(countPositiveMultiplesOfThirteen([26, 26, 0, -0, -13, 2]), 2);
  assert.equal(countNegativeMultiplesOfThirteen([-26, -26, 0, -0, 13, -2]), 2);
  assert.equal(countPositiveNonMultiplesOfThirteen([1, 1, 2, 13, 26, 0, -0, -1, -13]), 3);
});
