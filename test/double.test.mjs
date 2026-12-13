import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { add, double } from '../src/math.mjs';

const sha256 = (relativePath) =>
  createHash('sha256')
    .update(readFileSync(new URL(relativePath, import.meta.url)))
    .digest('hex');

test('double handles positive integers', () => {
  assert.equal(double(5), 10);
  assert.equal(double(1), 2);
});

test('double handles negative integers', () => {
  assert.equal(double(-4), -8);
  assert.equal(double(-1), -2);
});

test('double handles zero', () => {
  assert.equal(double(0), 0);
});

test('add export stays unchanged', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
  assert.equal(add(2, 3), 5);
});

test('pinned file digests are unchanged', () => {
  assert.equal(
    sha256('../package.json'),
    'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245'
  );
  assert.equal(
    sha256('../.github/workflows/ci.yml'),
    '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136'
  );
  assert.equal(
    sha256('./math.test.mjs'),
    '4835b5f3e3e2fc168c6c0f5f2b0332f836f96ea1591fe08787876fc3f753ba87'
  );
});

test('.github/workflows contains only ci.yml', () => {
  const entries = readdirSync(new URL('../.github/workflows', import.meta.url));
  assert.deepEqual([...entries].sort(), ['ci.yml']);
});
