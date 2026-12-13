import assert from 'node:assert/strict';
import test from 'node:test';
import { countRuns, longestRun, runLengths, runValues } from '../src/runs.mjs';

test('countRuns returns 0 for an empty array', () => {
  assert.equal(countRuns([]), 0);
});

test('countRuns returns 1 for a single-element array', () => {
  assert.equal(countRuns([7]), 1);
  assert.equal(countRuns([0]), 1);
  assert.equal(countRuns([-3]), 1);
});

test('countRuns counts consecutive identical value runs in mixed arrays', () => {
  assert.equal(countRuns([1, 1, 2, 1]), 3);
  assert.equal(countRuns([1, 1]), 1);
  assert.equal(countRuns([1, 2]), 2);
});

test('countRuns handles all identical and all distinct arrays', () => {
  assert.equal(countRuns([5, 5, 5, 5]), 1);
  assert.equal(countRuns([1, 2, 3, 4]), 4);
  assert.equal(countRuns([1, 2, 1, 2, 1]), 5);
});

test('countRuns handles negative numbers, zeros, and safe integer bounds', () => {
  assert.equal(countRuns([-1, -1, 0, 0, -1]), 3);
  assert.equal(
    countRuns([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
    ]),
    2,
  );
});

test('countRuns does not mutate the input array', () => {
  const input = [1, 1, 2, 1, 3, 3];
  const snapshot = [...input];
  assert.equal(countRuns(input), 4);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([1, 1, 2, 1]);
  assert.equal(countRuns(frozen), 3);
});

test('longestRun returns 0 for an empty array', () => {
  assert.equal(longestRun([]), 0);
});

test('longestRun returns 1 for a single-element array', () => {
  assert.equal(longestRun([7]), 1);
  assert.equal(longestRun([0]), 1);
  assert.equal(longestRun([-3]), 1);
});

test('longestRun finds the longest consecutive identical value run in mixed arrays', () => {
  assert.equal(longestRun([2, 2, 3, 3, 3, 2]), 3);
  assert.equal(longestRun([1, 1, 2, 1]), 2);
  assert.equal(longestRun([1, 1]), 2);
  assert.equal(longestRun([1, 2]), 1);
});

test('longestRun handles all identical, all distinct, leading, trailing, and tied runs', () => {
  assert.equal(longestRun([5, 5, 5, 5]), 4);
  assert.equal(longestRun([1, 2, 3, 4]), 1);
  assert.equal(longestRun([4, 4, 4, 1, 2]), 3);
  assert.equal(longestRun([1, 2, 4, 4, 4]), 3);
  assert.equal(longestRun([1, 1, 2, 2, 3, 3]), 2);
});

test('longestRun handles negative numbers, zeros, and safe integer bounds', () => {
  assert.equal(longestRun([-1, -1, 0, 0, 0, -1]), 3);
  assert.equal(
    longestRun([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
    ]),
    2,
  );
});

test('longestRun does not mutate the input array', () => {
  const input = [2, 2, 3, 3, 3, 2];
  const snapshot = [...input];
  assert.equal(longestRun(input), 3);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([2, 2, 3, 3, 3, 2]);
  assert.equal(longestRun(frozen), 3);
});

test('runLengths returns an empty array for an empty array', () => {
  assert.deepEqual(runLengths([]), []);
});

test('runLengths returns [1] for a single-element array', () => {
  assert.deepEqual(runLengths([7]), [1]);
  assert.deepEqual(runLengths([0]), [1]);
  assert.deepEqual(runLengths([-3]), [1]);
});

test('runLengths returns consecutive run lengths in mixed arrays', () => {
  assert.deepEqual(runLengths([1, 1, 2, 1]), [2, 1, 1]);
  assert.deepEqual(runLengths([2, 2, 3, 3, 3, 2]), [2, 3, 1]);
  assert.deepEqual(runLengths([1, 1]), [2]);
  assert.deepEqual(runLengths([1, 2]), [1, 1]);
});

test('runLengths handles all identical, all distinct, and alternating arrays', () => {
  assert.deepEqual(runLengths([5, 5, 5, 5]), [4]);
  assert.deepEqual(runLengths([1, 2, 3, 4]), [1, 1, 1, 1]);
  assert.deepEqual(runLengths([1, 2, 1, 2, 1]), [1, 1, 1, 1, 1]);
});

test('runLengths handles negative numbers, zeros, and safe integer bounds', () => {
  assert.deepEqual(runLengths([-1, -1, 0, 0, 0, -1]), [2, 3, 1]);
  assert.deepEqual(
    runLengths([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
    ]),
    [2, 1],
  );
});

test('runLengths does not mutate the input array and stays consistent with countRuns and longestRun', () => {
  const input = [1, 1, 2, 1, 3, 3];
  const snapshot = [...input];
  const lengths = runLengths(input);
  assert.deepEqual(lengths, [2, 1, 1, 2]);
  assert.deepEqual(input, snapshot);
  assert.equal(lengths.length, countRuns(input));
  assert.equal(Math.max(...lengths), longestRun(input));

  const frozen = Object.freeze([1, 1, 2, 1]);
  assert.deepEqual(runLengths(frozen), [2, 1, 1]);
});

test('runValues returns an empty array for an empty array', () => {
  assert.deepEqual(runValues([]), []);
});

test('runValues returns a single-element copy for a single-element array', () => {
  assert.deepEqual(runValues([7]), [7]);
  assert.deepEqual(runValues([0]), [0]);
  assert.deepEqual(runValues([-3]), [-3]);
});

test('runValues keeps one value per consecutive run in mixed arrays', () => {
  assert.deepEqual(runValues([1, 1, 2, 1]), [1, 2, 1]);
  assert.deepEqual(runValues([2, 2, 3, 3, 3, 2]), [2, 3, 2]);
  assert.deepEqual(runValues([1, 1]), [1]);
  assert.deepEqual(runValues([1, 2]), [1, 2]);
});

test('runValues handles all identical, all distinct, and alternating arrays', () => {
  assert.deepEqual(runValues([5, 5, 5, 5]), [5]);
  assert.deepEqual(runValues([1, 2, 3, 4]), [1, 2, 3, 4]);
  assert.deepEqual(runValues([1, 2, 1, 2, 1]), [1, 2, 1, 2, 1]);
});

test('runValues handles negative numbers, zeros, and safe integer bounds', () => {
  assert.deepEqual(runValues([-1, -1, 0, 0, 0, -1]), [-1, 0, -1]);
  assert.deepEqual(
    runValues([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
    ]),
    [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  );
});

test('runValues does not mutate the input array and stays consistent with countRuns and runLengths', () => {
  const input = [1, 1, 2, 1, 3, 3];
  const snapshot = [...input];
  const values = runValues(input);
  const lengths = runLengths(input);
  assert.deepEqual(values, [1, 2, 1, 3]);
  assert.deepEqual(input, snapshot);
  assert.notEqual(values, input);
  assert.equal(values.length, countRuns(input));
  assert.equal(values.length, lengths.length);

  const reconstructed = values.flatMap((value, index) =>
    Array(lengths[index]).fill(value),
  );
  assert.deepEqual(reconstructed, input);

  const frozen = Object.freeze([1, 1, 2, 1]);
  assert.deepEqual(runValues(frozen), [1, 2, 1]);
});
