import assert from 'node:assert/strict';
import test from 'node:test';
import { add, sumMultiplesOfEleven } from '../src/math.mjs';

test('keeps existing add behavior intact', () => {
  assert.equal(add(1, 2), 3);
  assert.equal(add(-5, 5), 0);
});

test('sums positive, negative, zero, and duplicate multiples of 11', () => {
  assert.equal(sumMultiplesOfEleven([11, 22, 33, 5, 10]), 66);
  assert.equal(sumMultiplesOfEleven([-11, -22, -3, 11]), -22);
  assert.equal(sumMultiplesOfEleven([-11, -33]), -44);
  assert.equal(sumMultiplesOfEleven([0]), 0);

  const negZeroResult = sumMultiplesOfEleven([-0]);
  assert.equal(Object.is(negZeroResult, 0), true);

  assert.equal(sumMultiplesOfEleven([0, 11, -0, -22]), -11);
  assert.equal(sumMultiplesOfEleven([11, 11, 11, -22, -22, 0, 0]), -11);
});

test('returns 0 for empty array or arrays without multiples of 11', () => {
  assert.equal(sumMultiplesOfEleven([]), 0);
  assert.equal(sumMultiplesOfEleven([1, 2, 3, -1, -10, 12, 100]), 0);
});

test('handles safe integer boundaries and left-to-right JS number summation order', () => {
  const maxSafeMultiple = 9007199254740984;
  const minSafeMultiple = -9007199254740984;

  assert.equal(sumMultiplesOfEleven([maxSafeMultiple]), maxSafeMultiple);
  assert.equal(sumMultiplesOfEleven([minSafeMultiple]), minSafeMultiple);
  assert.equal(sumMultiplesOfEleven([Number.MAX_SAFE_INTEGER]), 0);
  assert.equal(sumMultiplesOfEleven([Number.MIN_SAFE_INTEGER]), 0);

  assert.equal(
    sumMultiplesOfEleven([maxSafeMultiple, 11, minSafeMultiple]),
    (maxSafeMultiple + 11) + minSafeMultiple,
  );
  assert.equal(sumMultiplesOfEleven([maxSafeMultiple, minSafeMultiple, 11]), 11);

  for (const unsafe of [
    Number.MAX_SAFE_INTEGER + 1,
    Number.MIN_SAFE_INTEGER - 1,
    9007199254740995,
    -9007199254740995,
  ]) {
    assert.throws(() => sumMultiplesOfEleven([unsafe]), TypeError);
  }
});

test('throws TypeError for sparse arrays and prototype-shadowed holes', () => {
  // eslint-disable-next-line no-sparse-arrays
  const literalSparse = [11, , 22];
  const deletedHole = [11, 22, 33];
  delete deletedHole[1];

  assert.throws(() => sumMultiplesOfEleven(new Array(2)), TypeError);
  assert.throws(() => sumMultiplesOfEleven(literalSparse), TypeError);
  assert.throws(() => sumMultiplesOfEleven(deletedHole), TypeError);

  const proto = Object.create(Array.prototype);
  proto[1] = 22;
  // eslint-disable-next-line no-sparse-arrays
  const shadowed = [11, , 33];
  Object.setPrototypeOf(shadowed, proto);
  assert.equal(shadowed[1], 22);
  assert.throws(() => sumMultiplesOfEleven(shadowed), TypeError);
});

test('throws TypeError for non-arrays and invalid elements without coercion', () => {
  for (const nonArray of [
    undefined,
    null,
    11,
    '11',
    true,
    {},
    { 0: 11, length: 1 },
    new Int32Array([11, 22]),
    new Set([11, 22]),
  ]) {
    assert.throws(() => sumMultiplesOfEleven(nonArray), TypeError);
  }

  for (const badElement of [
    '11',
    11n,
    true,
    null,
    undefined,
    {},
    new Number(11),
    11.5,
    -11.1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]) {
    assert.throws(() => sumMultiplesOfEleven([11, badElement]), TypeError);
  }
});

test('does not mutate input array and works with frozen arrays', () => {
  const input = [22, -11, 5, 0, 33];
  assert.equal(sumMultiplesOfEleven(input), 44);
  assert.deepEqual(input, [22, -11, 5, 0, 33]);

  const frozen = Object.freeze([11, 22, 3]);
  assert.equal(sumMultiplesOfEleven(frozen), 33);
});

test('reads each own index strictly once and computes from cached value', () => {
  let reads = 0;
  const arr = [11, 0, 33];
  Object.defineProperty(arr, 1, {
    enumerable: true,
    configurable: true,
    get() {
      reads += 1;
      return reads === 1 ? 22 : '22';
    },
  });

  assert.equal(sumMultiplesOfEleven(arr), 66);
  assert.equal(reads, 1);

  let failReads = 0;
  const failingArr = [0, 'invalid'];
  Object.defineProperty(failingArr, 0, {
    enumerable: true,
    configurable: true,
    get() {
      failReads += 1;
      return failReads === 1 ? 22 : '22';
    },
  });

  assert.throws(() => sumMultiplesOfEleven(failingArr), TypeError);
  assert.equal(failReads, 1);
});
