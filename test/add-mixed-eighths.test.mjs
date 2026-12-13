import assert from 'node:assert/strict';
import test from 'node:test';
import { add } from '../src/math.mjs';

test('add combines mixed eighths', () => {
  assert.equal(add(-1.125, 0.5), -0.625);
});
