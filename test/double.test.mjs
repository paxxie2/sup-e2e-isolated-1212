import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import * as math from '../src/math.mjs';
import { add, double } from '../src/math.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const BASELINE_DIGESTS = {
  'package.json': 'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245',
  '.github/workflows/ci.yml': '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136',
  'test/math.test.mjs': '4835b5f3e3e2fc168c6c0f5f2b0332f836f96ea1591fe08787876fc3f753ba87',
};

function readBytes(relativePath) {
  return readFileSync(path.join(projectRoot, relativePath));
}

function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

test('double exposes a callable named export alongside add', () => {
  assert.equal(typeof double, 'function');
  assert.equal(typeof math.double, 'function');
  assert.equal(typeof math.add, 'function');
  assert.equal(double.name, 'double');
});

test('double handles positive integers', () => {
  assert.equal(double(1), 2);
  assert.equal(double(21), 42);
  assert.equal(double(100), 200);
  assert.equal(double(1234567), 2469134);
});

test('double handles negative integers', () => {
  assert.equal(double(-1), -2);
  assert.equal(double(-21), -42);
  assert.equal(double(-100), -200);
  assert.equal(double(-1234567), -2469134);
});

test('double handles zero', () => {
  assert.equal(double(0), 0);
  assert.equal(typeof double(0), 'number');
  assert.ok(Object.is(double(0), 0));
});

test('double matches an exact BigInt reference for large integers', () => {
  const samples = [
    2147483647,
    2147483648,
    1099511627776,
    9007199254740991,
    -2147483648,
    -9007199254740991,
  ];

  for (const value of samples) {
    const expected = BigInt(value) * 2n;
    const actual = double(value);
    assert.equal(typeof actual, 'number', `double(${value}) must return a number`);
    assert.ok(Number.isInteger(actual), `double(${value}) must return an integer`);
    assert.equal(BigInt(actual), expected, `double(${value}) must equal ${expected}`);
  }
});

test('add export is unchanged', () => {
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});

for (const [relativePath, expectedDigest] of Object.entries(BASELINE_DIGESTS)) {
  test(`baseline digest is unchanged for ${relativePath}`, () => {
    assert.equal(sha256Hex(readBytes(relativePath)), expectedDigest);
  });
}

test('.github/workflows contains only ci.yml', () => {
  const entries = readdirSync(path.join(projectRoot, '.github', 'workflows'));
  assert.deepEqual([...entries].sort(), ['ci.yml']);
});

test('package.json test script remains node --test', () => {
  const pkg = JSON.parse(readBytes('package.json').toString('utf8'));
  assert.equal(pkg.scripts.test, 'node --test');
});
