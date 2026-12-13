import test from 'node:test';
import assert from 'node:assert/strict';
import { countRises } from '../src/rises.mjs';

test('countRises returns 0 for empty and single-element arrays', () => {
  assert.equal(countRises([]), 0);
  assert.equal(countRises([42]), 0);
});

test('countRises counts strict rises in mixed sequence with plateaus', () => {
  assert.equal(countRises([1, 2, 2, 5]), 2);
});

test('countRises returns 0 for constant and strictly decreasing sequences', () => {
  assert.equal(countRises([3, 3, 3]), 0);
  assert.equal(countRises([5, 4, 3, 2, 1]), 0);
});

test('countRises handles strictly increasing and negative integer sequences', () => {
  assert.equal(countRises([1, 2, 3, 4]), 3);
  assert.equal(countRises([-5, -2, -2, 0, -1, 3]), 3);
});
