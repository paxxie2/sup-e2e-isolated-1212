import assert from 'node:assert/strict';
import test from 'node:test';
import { countRuns } from '../src/runs.mjs';

test('countRuns returns 0 for an empty array', () => {
  assert.equal(countRuns([]), 0);
});

test('countRuns returns 1 for a single-element array', () => {
  assert.equal(countRuns([42]), 1);
  assert.equal(countRuns([0]), 1);
});

test('countRuns counts runs in mixed sequences including the example', () => {
  assert.equal(countRuns([1, 1, 2, 1]), 3);
  assert.equal(countRuns([1, 2, 2, 2, 3]), 3);
});

test('countRuns handles all identical and all distinct elements', () => {
  assert.equal(countRuns([5, 5, 5, 5]), 1);
  assert.equal(countRuns([1, 2, 3, 4]), 4);
  assert.equal(countRuns([0, -1, 0, -1]), 4);
});

test('countRuns handles negative integers, zeros, and safe integer bounds', () => {
  assert.equal(countRuns([-2, -2, 0, 0, 3]), 3);
  assert.equal(
    countRuns([
      Number.MIN_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      0,
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
    ]),
    3,
  );
});

test('countRuns does not mutate the input array', () => {
  const input = [1, 1, 2, 1];
  const snapshot = [...input];
  assert.equal(countRuns(input), 3);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([-3, -3, 0, 4, 4]);
  assert.equal(countRuns(frozen), 3);
});
