import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { add, double } from '../src/math.mjs';

const repoFile = (relativePath) => new URL(`../${relativePath}`, import.meta.url);

const sha256 = (relativePath) =>
  createHash('sha256').update(readFileSync(repoFile(relativePath))).digest('hex');

test('double doubles positive integers', () => {
  assert.equal(double(2), 4);
  assert.equal(double(7), 14);
});

test('double doubles negative integers', () => {
  assert.equal(double(-3), -6);
  assert.equal(double(-1), -2);
});

test('double of zero is zero', () => {
  assert.equal(double(0), 0);
});

test('double matches an exact BigInt reference for a large safe integer', () => {
  const input = 2147483647;
  const expected = Number(2n * BigInt(input));
  assert.equal(double(input), expected);
});

test('add export is unchanged', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});

test('pinned files keep their SHA-256 digests', () => {
  assert.equal(
    sha256('package.json'),
    'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245'
  );
  assert.equal(
    sha256('.github/workflows/ci.yml'),
    '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136'
  );
  assert.equal(
    sha256('test/math.test.mjs'),
    '4835b5f3e3e2fc168c6c0f5f2b0332f836f96ea1591fe08787876fc3f753ba87'
  );
});

test('.github/workflows contains only ci.yml', () => {
  const entries = readdirSync(new URL('../.github/workflows/', import.meta.url)).sort();
  assert.deepEqual(entries, ['ci.yml']);
});
