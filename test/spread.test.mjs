import test from 'node:test';
import assert from 'node:assert/strict';
import { spread } from '../src/spread.mjs';

test('spread returns null for an empty array', () => {
  assert.equal(spread([]), null);
});

test('spread returns 0 for single-element arrays', () => {
  assert.equal(spread([7]), 0);
  assert.equal(spread([-3]), 0);
  assert.equal(spread([0]), 0);
});

test('spread handles negative and mixed integers', () => {
  assert.equal(spread([-10, -2, -5]), 8);
  assert.equal(spread([-4, 0, 5]), 9);
});

test('spread computes max minus min for positive integers', () => {
  assert.equal(spread([3, 1, 9, 4]), 8);
  assert.equal(spread([5, 5, 5]), 0);
});

test('spread does not mutate the input array', () => {
  const input = [4, -1, 7, 2];
  const snapshot = [...input];
  assert.equal(spread(input), 8);
  assert.deepEqual(input, snapshot);
});
