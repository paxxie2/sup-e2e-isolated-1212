import assert from 'node:assert/strict';
import test from 'node:test';
import { clamp } from '../src/math.mjs';

const isExpectedTypeError = (error) =>
  error instanceof TypeError &&
  error.message === 'clamp arguments must be finite numbers';

const isExpectedRangeError = (error) =>
  error instanceof RangeError && error.message === 'min must be <= max';

test('clamp returns value inside the range', () => {
  assert.equal(clamp(5, 0, 10), 5);
});

test('clamp returns the lower bound when value is below min', () => {
  assert.equal(clamp(-1, 0, 10), 0);
});

test('clamp returns the upper bound when value is above max', () => {
  assert.equal(clamp(11, 0, 10), 10);
});

test('clamp includes range boundaries', () => {
  assert.equal(clamp(0, 0, 10), 0);
  assert.equal(clamp(10, 0, 10), 10);
  assert.equal(clamp(4, 4, 4), 4);
});

test('clamp supports negative ranges', () => {
  assert.equal(clamp(-10, -5, -1), -5);
  assert.equal(clamp(-3, -5, -1), -3);
  assert.equal(clamp(0, -5, -1), -1);
});

test('clamp rejects non-finite and non-number arguments with TypeError', () => {
  for (const invalid of [NaN, Infinity, '1']) {
    assert.throws(() => clamp(invalid, 0, 1), isExpectedTypeError);
    assert.throws(() => clamp(0, invalid, 1), isExpectedTypeError);
    assert.throws(() => clamp(0, 1, invalid), isExpectedTypeError);
  }
});

test('clamp rejects inverted bounds with RangeError', () => {
  assert.throws(() => clamp(2, 3, 1), isExpectedRangeError);
});
