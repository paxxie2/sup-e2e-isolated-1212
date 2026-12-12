import assert from 'node:assert/strict';
import test from 'node:test';
import { add } from '../src/math.mjs';

test('add combines mixed quarters', () => {
  assert.equal(add(-1.25, 0.5), -0.75);
});
