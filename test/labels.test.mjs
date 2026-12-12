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

test('splitLabels deduplicates trimmed labels while preserving first-occurrence order when unique is true', () => {
  assert.deepEqual(
    splitLabels(' beta , alpha , beta , gamma , \talpha\n , delta ,  beta ', true),
    ['beta', 'alpha', 'gamma', 'delta'],
  );
  assert.deepEqual(
    splitLabels('  bug , bug, \tbug\r\n, feat , feat ', true),
    ['bug', 'feat'],
  );
});

test('splitLabels keeps default duplicate-preserving behavior when unique is omitted, undefined, or false', () => {
  assert.deepEqual(splitLabels('a, b, a'), ['a', 'b', 'a']);
  assert.deepEqual(splitLabels('a, b, a', undefined), ['a', 'b', 'a']);
  assert.deepEqual(splitLabels('a, b, a', false), ['a', 'b', 'a']);
});

test('splitLabels handles boundary inputs when unique is true', () => {
  assert.deepEqual(splitLabels('', true), []);
  assert.deepEqual(splitLabels('   \t\n  ', true), []);
  assert.deepEqual(splitLabels(',,,', true), []);
  assert.deepEqual(splitLabels(',  a , , a , ', true), ['a']);
  assert.deepEqual(splitLabels('  solo  ', true), ['solo']);
  assert.deepEqual(splitLabels('dup, dup, dup', true), ['dup']);
});

test('splitLabels throws TypeError for non-boolean unique values', () => {
  const invalidUniqueValues = [
    null,
    0,
    1,
    Number.NaN,
    '',
    'true',
    'false',
    {},
    ['true'],
    Symbol('unique'),
    new Boolean(true),
  ];

  for (const invalid of invalidUniqueValues) {
    assert.throws(() => splitLabels('a, b', invalid), TypeError);
  }
});
