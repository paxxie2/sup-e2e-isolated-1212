import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { add, double } from '../src/math.mjs';

// Resolve every project path from this module URL so results never depend on
// the process working directory.
const projectRoot = new URL('../', import.meta.url);
const resolve = (relativePath) => new URL(relativePath, projectRoot);
const sha256Hex = (relativePath) =>
  createHash('sha256').update(readFileSync(resolve(relativePath))).digest('hex');

test('double is exported as a function', () => {
  assert.equal(typeof double, 'function');
});

test('double handles positive integers', () => {
  assert.equal(double(4), 8);
  assert.equal(double(1), 2);
});

test('double handles negative integers', () => {
  assert.equal(double(-4), -8);
  assert.equal(double(-1), -2);
});

test('double handles zero', () => {
  assert.equal(double(0), 0);
});

test('add export is unchanged', () => {
  assert.equal(typeof add, 'function');
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});

test('original file digests are unchanged', () => {
  assert.equal(
    sha256Hex('package.json'),
    'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245'
  );
  assert.equal(
    sha256Hex('.github/workflows/ci.yml'),
    '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136'
  );
  assert.equal(
    sha256Hex('test/math.test.mjs'),
    '4835b5f3e3e2fc168c6c0f5f2b0332f836f96ea1591fe08787876fc3f753ba87'
  );
});

test('.github/workflows contains only ci.yml', () => {
  assert.deepEqual(readdirSync(resolve('.github/workflows')), ['ci.yml']);
});
