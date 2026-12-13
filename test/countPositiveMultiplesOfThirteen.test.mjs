import assert from 'node:assert/strict';
import test from 'node:test';
import { add, countPositiveMultiplesOfThirteen } from '../src/math.mjs';

test('countPositiveMultiplesOfThirteen counts strictly positive multiples of 13 including duplicates', () => {
  const result = countPositiveMultiplesOfThirteen([26, 26, 0, -0, -13, 2]);
  assert.equal(typeof result, 'number');
  assert.equal(result, 2);

  assert.equal(countPositiveMultiplesOfThirteen([]), 0);
  assert.equal(countPositiveMultiplesOfThirteen([13, 13, 13, 26, 39]), 5);
  assert.equal(countPositiveMultiplesOfThirteen([0, -0, -13, -26, -1, 1, 12, 14]), 0);
});

test('countPositiveMultiplesOfThirteen handles safe integer boundaries and rejects unsafe integers', () => {
  const maxSafeMultiple = Number.MAX_SAFE_INTEGER - 5;
  assert.equal(maxSafeMultiple, 9007199254740986);
  assert.equal(countPositiveMultiplesOfThirteen([maxSafeMultiple]), 1);

  assert.equal(countPositiveMultiplesOfThirteen([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(
    countPositiveMultiplesOfThirteen([Number.MIN_SAFE_INTEGER, -maxSafeMultiple]),
    0,
  );

  for (const unsafe of [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MIN_SAFE_INTEGER - 1,
    9007199254741012,
    -9007199254741012,
  ]) {
    assert.throws(() => countPositiveMultiplesOfThirteen([unsafe]), TypeError);
  }
});

test('countPositiveMultiplesOfThirteen throws TypeError on non-arrays and sparse holes', () => {
  for (const invalidInput of [
    undefined,
    null,
    13,
    '13',
    true,
    {},
    { 0: 13, length: 1 },
    new Int32Array([13]),
    new Set([13]),
  ]) {
    assert.throws(() => countPositiveMultiplesOfThirteen(invalidInput), TypeError);
  }

  // eslint-disable-next-line no-sparse-arrays
  assert.throws(() => countPositiveMultiplesOfThirteen([13, , 26]), TypeError);
  assert.throws(() => countPositiveMultiplesOfThirteen(new Array(1)), TypeError);

  const deletedElementArray = [13, 26];
  delete deletedElementArray[1];
  assert.throws(() => countPositiveMultiplesOfThirteen(deletedElementArray), TypeError);

  Object.defineProperty(Array.prototype, 1, {
    value: 13,
    configurable: true,
  });
  try {
    // eslint-disable-next-line no-sparse-arrays
    assert.throws(() => countPositiveMultiplesOfThirteen([26, , 39]), TypeError);
  } finally {
    delete Array.prototype[1];
  }
});

test('countPositiveMultiplesOfThirteen throws TypeError on non-numbers, floats, and non-finite numbers without coercion', () => {
  for (const invalidElement of [
    '13',
    13n,
    true,
    false,
    null,
    undefined,
    {},
    [13],
    new Number(13),
    Symbol('13'),
    13.5,
    13.1,
    -13.5,
    0.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]) {
    assert.throws(() => countPositiveMultiplesOfThirteen([invalidElement]), TypeError);
  }
});

test('countPositiveMultiplesOfThirteen reads each own index once in sequential order', () => {
  let reads0 = 0;
  let reads1 = 0;
  const arr = [];

  Object.defineProperty(arr, 0, {
    enumerable: true,
    get() {
      reads0 += 1;
      return reads0 === 1 ? 26 : 1;
    },
  });
  Object.defineProperty(arr, 1, {
    enumerable: true,
    get() {
      reads1 += 1;
      return reads1 === 1 ? 13 : 'bad';
    },
  });

  assert.equal(countPositiveMultiplesOfThirteen(arr), 2);
  assert.equal(reads0, 1);
  assert.equal(reads1, 1);

  let seqReads0 = 0;
  let seqReads2 = 0;
  const failFastArr = [];
  Object.defineProperty(failFastArr, 0, {
    enumerable: true,
    get() {
      seqReads0 += 1;
      return 13;
    },
  });
  failFastArr[1] = '13';
  Object.defineProperty(failFastArr, 2, {
    enumerable: true,
    get() {
      seqReads2 += 1;
      return 26;
    },
  });

  assert.throws(() => countPositiveMultiplesOfThirteen(failFastArr), TypeError);
  assert.equal(seqReads0, 1);
  assert.equal(seqReads2, 0);

  let invalidGetterReads = 0;
  const invalidGetterArr = [];
  Object.defineProperty(invalidGetterArr, 0, {
    enumerable: true,
    get() {
      invalidGetterReads += 1;
      return invalidGetterReads === 1 ? 13.5 : 13;
    },
  });

  assert.throws(() => countPositiveMultiplesOfThirteen(invalidGetterArr), TypeError);
  assert.equal(invalidGetterReads, 1);
});

test('countPositiveMultiplesOfThirteen does not mutate input arrays and preserves add compatibility', () => {
  const validInput = [26, 0, -13, 39, 7];
  const validSnapshot = [...validInput];
  assert.equal(countPositiveMultiplesOfThirteen(validInput), 2);
  assert.deepEqual(validInput, validSnapshot);
  assert.equal(validInput.length, 5);

  const frozenInput = Object.freeze([13, 26, 0, -13]);
  assert.equal(countPositiveMultiplesOfThirteen(frozenInput), 2);

  const invalidInput = [13, 'bad', 26];
  const invalidSnapshot = [...invalidInput];
  assert.throws(() => countPositiveMultiplesOfThirteen(invalidInput), TypeError);
  assert.deepEqual(invalidInput, invalidSnapshot);
  assert.equal(invalidInput.length, 3);

  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
});
