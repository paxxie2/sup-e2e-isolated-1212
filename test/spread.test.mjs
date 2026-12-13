import test from 'node:test';
import assert from 'node:assert/strict';
import { spread } from '../src/spread.mjs';

test('spread returns null for an empty array', () => {
  assert.equal(spread([]), null);
});

test('spread returns 0 for single-value arrays', () => {
  assert.equal(spread([7]), 0);
  assert.equal(spread([0]), 0);
  assert.equal(spread([-5]), 0);
});

test('spread handles negative and mixed-sign integer arrays', () => {
  assert.equal(spread([-10, -2, -6]), 8);
  assert.equal(spread([-4, 0, 5]), 9);
  assert.equal(spread([-1, -1, -1]), 0);
});

test('spread handles positive integer arrays', () => {
  assert.equal(spread([3, 1, 9, 4]), 8);
  assert.equal(spread([5, 5, 5]), 0);
});

test('spread does not mutate the input array', () => {
  const input = [3, -2, 9, 1, -5];
  const snapshot = [...input];
  const result = spread(input);

  assert.equal(result, 14);
  assert.deepEqual(input, snapshot);

  const frozen = Object.freeze([4, -1, 7]);
  assert.equal(spread(frozen), 8);
});
