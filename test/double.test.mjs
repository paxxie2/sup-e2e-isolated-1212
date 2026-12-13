import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { add, double } from '../src/math.mjs';

const testDir = dirname(fileURLToPath(import.meta.url));
const rootDir = join(testDir, '..');

const sha256 = (relativePath) =>
  createHash('sha256').update(readFileSync(join(rootDir, relativePath))).digest('hex');

test('double handles positive integers', () => {
  assert.equal(double(1), 2);
  assert.equal(double(21), 42);
});

test('double handles negative integers', () => {
  assert.equal(double(-1), -2);
  assert.equal(double(-3), -6);
});

test('double handles zero', () => {
  assert.equal(double(0), 0);
});

test('add export is unchanged', () => {
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});

test('pinned files keep their published SHA-256 digests', () => {
  const expected = {
    'package.json': 'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245',
    '.github/workflows/ci.yml': '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136',
    'test/math.test.mjs': '4835b5f3e3e2fc168c6c0f5f2b0332f836f96ea1591fe08787876fc3f753ba87',
  };

  for (const [relativePath, digest] of Object.entries(expected)) {
    assert.equal(sha256(relativePath), digest, relativePath);
  }
});

test('.github/workflows contains only ci.yml', () => {
  assert.deepEqual(readdirSync(join(rootDir, '.github', 'workflows')), ['ci.yml']);
});

test('no test module spawns a shell', () => {
  const forbidden = 'node:' + 'child_' + 'process';

  for (const entry of readdirSync(testDir)) {
    const entryPath = join(testDir, entry);
    if (!statSync(entryPath).isFile()) {
      continue;
    }

    const source = readFileSync(entryPath, 'utf8');
    assert.equal(source.includes(forbidden), false, entry);
  }
});
