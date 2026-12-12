import assert from 'node:assert/strict';
import test from 'node:test';
import { add } from '../src/math.mjs';

test('add preserves the largest safe sum', () => {
  assert.equal(add(Number.MAX_SAFE_INTEGER - 1, 1), Number.MAX_SAFE_INTEGER);
});
