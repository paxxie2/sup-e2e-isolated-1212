import test from 'node:test';
import assert from 'node:assert/strict';
import { countRises } from '../src/rises.mjs';

test('countRises returns 0 for empty and single-element arrays', () => {
  assert.equal(countRises([]), 0);
  assert.equal(countRises([42]), 0);
  assert.equal(countRises([0]), 0);
});

test('countRises counts strict adjacent increases for the example input', () => {
  assert.equal(countRises([1, 2, 2, 5]), 2);
});

test('countRises handles increasing, decreasing, equal, and negative sequences', () => {
  assert.equal(countRises([1, 2, 3, 4]), 3);
  assert.equal(countRises([5, 4, 3]), 0);
  assert.equal(countRises([2, 2, 2]), 0);
  assert.equal(countRises([-5, -2, -2, 0, -1]), 2);
  assert.equal(countRises([-1, 0]), 1);
  assert.equal(countRises([0, -1]), 0);
});
