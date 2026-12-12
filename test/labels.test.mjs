import assert from 'node:assert/strict';
import test from 'node:test';
import { splitLabels } from '../src/labels.mjs';

test('splitLabels splits on ASCII comma and trims surrounding whitespace', () => {
  assert.deepEqual(
    splitLabels('  bug fix , \tfeature\n , docs\r\n , \u00a0chore\u00a0 '),
    ['bug fix', 'feature', 'docs', 'chore'],
  );
});

test('splitLabels preserves original order and duplicate labels', () => {
  assert.deepEqual(
    splitLabels('beta, alpha, beta, gamma, alpha'),
    ['beta', 'alpha', 'beta', 'gamma', 'alpha'],
  );
});

test('splitLabels ignores empty labels and handles boundary inputs', () => {
  assert.deepEqual(splitLabels(''), []);
  assert.deepEqual(splitLabels('   \t\n  '), []);
  assert.deepEqual(splitLabels(',,,'), []);
  assert.deepEqual(splitLabels(',  a , ,  , b , '), ['a', 'b']);
  assert.deepEqual(splitLabels('  solo  '), ['solo']);
  assert.deepEqual(splitLabels(' a，b '), ['a，b']);
});

test('splitLabels throws TypeError for non-string inputs', () => {
  const invalidInputs = [
    null,
    undefined,
    0,
    42,
    Number.NaN,
    true,
    false,
    {},
    ['a', 'b'],
    Symbol('a'),
    new String('a'),
  ];

  assert.throws(() => splitLabels(), TypeError);
  for (const input of invalidInputs) {
    assert.throws(() => splitLabels(input), TypeError);
  }
});
