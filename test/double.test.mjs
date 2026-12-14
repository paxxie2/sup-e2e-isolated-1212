import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { add, double } from '../src/math.mjs';

const repoFile = (relativePath) =>
  fileURLToPath(new URL(`../${relativePath}`, import.meta.url));

test('double doubles positive integers', () => {
  assert.equal(double(1), 2);
  assert.equal(double(5), 10);
  assert.equal(double(12), 24);
});

test('double doubles negative integers', () => {
  assert.equal(double(-1), -2);
  assert.equal(double(-4), -8);
  assert.equal(double(-25), -50);
});

test('double leaves zero at zero', () => {
  assert.equal(double(0), 0);
});

test('double matches an exact BigInt reference for large safe integers', () => {
  const inputs = [2 ** 40, 2 ** 52, 4503599627370495];
  for (const n of inputs) {
    const expected = Number(BigInt(n) * 2n);
    assert.equal(double(n), expected, `double(${n})`);
  }
});

test('add export is unchanged', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});

const PINNED_DIGESTS = {
  'package.json': 'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245',
  '.github/workflows/ci.yml': '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136',
  'test/math.test.mjs': '4835b5f3e3e2fc168c6c0f5f2b0332f836f96ea1591fe08787876fc3f753ba87',
};

test('pinned original files are byte-for-byte unchanged', () => {
  for (const [relativePath, expected] of Object.entries(PINNED_DIGESTS)) {
    const bytes = readFileSync(repoFile(relativePath));
    const actual = createHash('sha256').update(bytes).digest('hex');
    assert.equal(actual, expected, `${relativePath} sha256`);
  }
});

test('.github/workflows contains only ci.yml', () => {
  const entries = readdirSync(repoFile('.github/workflows')).slice().sort();
  assert.deepEqual(entries, ['ci.yml']);
});
