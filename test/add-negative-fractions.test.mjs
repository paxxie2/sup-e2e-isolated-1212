import assert from 'node:assert/strict';
import test from 'node:test';
import { add } from '../src/math.mjs';

test('add combines two negative fractions', () => {
  assert.equal(add(-1.25, -0.5), -1.75);
});
