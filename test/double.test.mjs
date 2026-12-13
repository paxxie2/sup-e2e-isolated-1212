import assert from 'node:assert/strict';
import test from 'node:test';
import { double } from '../src/math.mjs';

test('double handles positive integers', () => {
  assert.equal(double(4), 8);
  assert.equal(double(1), 2);
});

test('double handles negative integers', () => {
  assert.equal(double(-5), -10);
  assert.equal(double(-1), -2);
});

test('double handles zero', () => {
  assert.equal(double(0), 0);
});
