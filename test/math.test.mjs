import assert from 'node:assert/strict';
import test from 'node:test';
import { add } from '../src/math.mjs';

test('add handles negative numbers and zero', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});
