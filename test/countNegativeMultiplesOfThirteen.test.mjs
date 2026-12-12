import assert from 'node:assert/strict';
import test from 'node:test';
import {
  add,
  countNegativeMultiplesOfThirteen,
  countPositiveMultiplesOfThirteen,
} from '../src/math.mjs';

test('countNegativeMultiplesOfThirteen counts strictly negative multiples of 13 including duplicates', () => {
  const result = countNegativeMultiplesOfThirteen([-26, -26, 0, -0, 13, -2]);
  assert.equal(typeof result, 'number');
  assert.equal(result, 2);

  assert.equal(countNegativeMultiplesOfThirteen([]), 0);
  assert.equal(countNegativeMultiplesOfThirteen([-13, -13, -13, -26, -39]), 5);
  assert.equal(countNegativeMultiplesOfThirteen([0, -0, 13, 26, 1, -1, -12, -14]), 0);
});

test('countNegativeMultiplesOfThirteen handles safe integer boundaries and rejects unsafe integers', () => {
  const minSafeMultiple = Number.MIN_SAFE_INTEGER + 5;
  assert.equal(minSafeMultiple, -9007199254740986);
  assert.equal(countNegativeMultiplesOfThirteen([minSafeMultiple]), 1);

  assert.equal(countNegativeMultiplesOfThirteen([Number.MIN_SAFE_INTEGER]), 0);
  assert.equal(
    countNegativeMultiplesOfThirteen([Number.MAX_SAFE_INTEGER, -minSafeMultiple]),
    0,
  );

  for (const unsafe of [
    Number.MIN_SAFE_INTEGER - 1,
    Number.MAX_SAFE_INTEGER + 1,
    -9007199254741012,
    9007199254741012,
  ]) {
    assert.throws(() => countNegativeMultiplesOfThirteen([unsafe]), TypeError);
  }
});

test('countNegativeMultiplesOfThirteen throws TypeError on non-arrays and sparse holes', () => {
  for (const invalidInput of [
    undefined,
    null,
    -13,
    '-13',
    true,
    {},
    { 0: -13, length: 1 },
    new Int32Array([-13]),
    new Set([-13]),
  ]) {
    assert.throws(() => countNegativeMultiplesOfThirteen(invalidInput), TypeError);
  }

  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countNegativeMultiplesOfThirteen([-13, , -26]), TypeError);
  assert.throws(() => countNegativeMultiplesOfThirteen(new Array(1)), TypeError);

  const deletedElementArray = [-13, -26];
  delete deletedElementArray[1];
  assert.throws(() => countNegativeMultiplesOfThirteen(deletedElementArray), TypeError);

  Object.defineProperty(Array.prototype, 1, {
    value: -13,
    configurable: true,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countNegativeMultiplesOfThirteen([-26, , -39]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('countNegativeMultiplesOfThirteen throws TypeError on non-numbers, floats, and non-finite numbers without coercion', () => {
  for (const invalidElement of [
    '-13',
    -13n,
    true,
    false,
    null,
    undefined,
    {},
    [-13],
    new Number(-13),
    Symbol('-13'),
    -13.5,
    -13.1,
    13.5,
    -0.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]) {
    assert.throws(() => countNegativeMultiplesOfThirteen([invalidElement]), TypeError);
  }
});

test('countNegativeMultiplesOfThirteen reads each own index once in sequential order', () => {
  let reads0 = 0;
  let reads1 = 0;
  let reads2 = 0;
  const arr = [];

  Object.defineProperty(arr, 0, {
    enumerable: true,
    get() {
      reads0 += 1;
      return reads0 === 1 ? -26 : -1;
    },
  });
  Object.defineProperty(arr, 1, {
    enumerable: true,
    get() {
      reads1 += 1;
      return reads1 === 1 ? -13 : 'bad';
    },
  });
  Object.defineProperty(arr, 2, {
    enumerable: true,
    get() {
      reads2 += 1;
      return reads2 === 1 ? -1 : -39;
    },
  });

  assert.equal(countNegativeMultiplesOfThirteen(arr), 2);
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
      return -13;
    },
  });
  failFastArr[1] = '-13';
  Object.defineProperty(failFastArr, 2, {
    enumerable: true,
    get() {
      seqReads2 += 1;
      return -26;
    },
  });

  assert.throws(() => countNegativeMultiplesOfThirteen(failFastArr), TypeError);
  assert.equal(seqReads0, 1);
  assert.equal(seqReads2, 0);

  let invalidGetterReads = 0;
  const invalidGetterArr = [];
  Object.defineProperty(invalidGetterArr, 0, {
    enumerable: true,
    get() {
      invalidGetterReads += 1;
      return invalidGetterReads === 1 ? -13.5 : -13;
    },
  });

  assert.throws(() => countNegativeMultiplesOfThirteen(invalidGetterArr), TypeError);
  assert.equal(invalidGetterReads, 1);
});

test('countNegativeMultiplesOfThirteen does not mutate input arrays and preserves existing exports', () => {
  const validInput = [-26, 0, 13, -39, -7];
  const validSnapshot = [...validInput];
  assert.equal(countNegativeMultiplesOfThirteen(validInput), 2);
  assert.deepEqual(validInput, validSnapshot);
  assert.equal(validInput.length, 5);

  const frozenInput = Object.freeze([-13, -26, 0, 13]);
  assert.equal(countNegativeMultiplesOfThirteen(frozenInput), 2);

  const invalidInput = [-13, 'bad', -26];
  const invalidSnapshot = [...invalidInput];
  assert.throws(() => countNegativeMultiplesOfThirteen(invalidInput), TypeError);
  assert.deepEqual(invalidInput, invalidSnapshot);
  assert.equal(invalidInput.length, 3);

  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(countPositiveMultiplesOfThirteen([26, 26, 0, -0, -13, 2]), 2);
});
