import assert from 'node:assert/strict';
import test from 'node:test';
import { formatMinutes } from '../src/durations.mjs';

test('formatMinutes formats standard minute counts', () => {
  assert.equal(formatMinutes(65), '1h 5m');
  assert.equal(formatMinutes(125), '2h 5m');
});

test('formatMinutes handles boundary values', () => {
  assert.equal(formatMinutes(0), '0h 0m');
  assert.equal(formatMinutes(-0), '0h 0m');
  assert.equal(formatMinutes(1), '0h 1m');
  assert.equal(formatMinutes(59), '0h 59m');
  assert.equal(formatMinutes(60), '1h 0m');
  assert.equal(formatMinutes(9007199254740959), '150119987579015h 59m');
  assert.equal(formatMinutes(Number.MAX_SAFE_INTEGER), '150119987579016h 31m');
});

test('formatMinutes throws TypeError for invalid inputs', () => {
  const invalidInputs = [
    -1,
    -60,
    1.5,
    0.1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
    '65',
    '0',
    null,
    undefined,
    {},
    [],
    true,
    false,
    65n,
  ];

  for (const input of invalidInputs) {
    assert.throws(() => formatMinutes(input), TypeError);
  }
});
