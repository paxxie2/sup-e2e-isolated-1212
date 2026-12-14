import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { add, double } from '../src/math.mjs';

const digestOf = (relativePath) =>
  createHash('sha256')
    .update(readFileSync(new URL(relativePath, import.meta.url)))
    .digest('hex');

test('double returns n + n for positive integers', () => {
  assert.equal(double(5), 10);
  assert.equal(double(7), 14);
  assert.equal(double(1), 2);
});

test('double returns n + n for negative integers', () => {
  assert.equal(double(-4), -8);
  assert.equal(double(-1), -2);
  assert.equal(double(-25), -50);
});

test('double returns 0 for zero', () => {
  assert.equal(double(0), 0);
});

test('double stays exact for large integers', () => {
  const input = 2n ** 63n;
  const expected = 2n ** 64n;
  assert.equal(double(input), expected);
});

test('add export is unchanged', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
  assert.equal(add(2, 3), 5);
});

test('baseline dependency, workflow and existing test files are unchanged', () => {
  assert.equal(
    digestOf('../package.json'),
    'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245'
  );
  assert.equal(
    digestOf('../.github/workflows/ci.yml'),
    '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136'
  );
  assert.equal(
    digestOf('./math.test.mjs'),
    '4835b5f3e3e2fc168c6c0f5f2b0332f836f96ea1591fe08787876fc3f753ba87'
  );
});

test('.github/workflows contains only ci.yml', () => {
  const entries = readdirSync(new URL('../.github/workflows/', import.meta.url)).sort();
  assert.deepEqual(entries, ['ci.yml']);
});

test('tests do not use shell commands', () => {
  const source = readFileSync(new URL(import.meta.url), 'utf8');
  const forbidden = ['node:' + 'child' + '_process', 'exec' + 'Sync', 'sp' + 'awn'];
  for (const token of forbidden) {
    assert.equal(source.includes(token), false, 'forbidden token found in test source');
  }
});
