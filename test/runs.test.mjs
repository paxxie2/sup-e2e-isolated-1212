import assert from 'node:assert/strict';
import test from 'node:test';
import { countRuns } from '../src/runs.mjs';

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
