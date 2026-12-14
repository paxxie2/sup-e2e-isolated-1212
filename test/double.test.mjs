import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as math from '../src/math.mjs';
import { add, double } from '../src/math.mjs';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const sha256 = (relativePath) =>
  createHash('sha256')
    .update(readFileSync(resolve(projectRoot, relativePath)))
    .digest('hex');

const PINNED_DIGESTS = {
  'package.json': 'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245',
  '.github/workflows/ci.yml': '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136',
  'test/math.test.mjs': '4835b5f3e3e2fc168c6c0f5f2b0332f836f96ea1591fe08787876fc3f753ba87',
};

test('double doubles positive integers', () => {
  assert.equal(double(1), 2);
  assert.equal(double(4), 8);
  assert.equal(double(21), 42);
});

test('double doubles negative integers', () => {
  assert.equal(double(-1), -2);
  assert.equal(double(-5), -10);
  assert.equal(double(-21), -42);
});

test('double of zero is zero', () => {
  assert.equal(double(0), 0);
});

test('double matches an exact BigInt reference for large integers', () => {
  const inputs = [9007199254740991, 2 ** 53, -9007199254740991, -(2 ** 53)];
  for (const n of inputs) {
    const expected = Number(BigInt(n) * 2n);
    assert.equal(double(n), expected, `double(${n}) should equal the exact doubled value`);
  }
});

test('add export behavior is unchanged', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
  assert.equal(add(3, 2), 5);
});

test('module exposes add and double as own named exports', () => {
  assert.ok(Object.hasOwn(math, 'add'));
  assert.ok(Object.hasOwn(math, 'double'));
  assert.equal(typeof add, 'function');
  assert.equal(typeof double, 'function');
});

test('pinned file digests are unchanged', () => {
  for (const [relativePath, expected] of Object.entries(PINNED_DIGESTS)) {
    assert.equal(sha256(relativePath), expected, `${relativePath} digest changed`);
  }
});

test('workflow directory contains only ci.yml', () => {
  assert.deepEqual(readdirSync(resolve(projectRoot, '.github/workflows')), ['ci.yml']);
});
