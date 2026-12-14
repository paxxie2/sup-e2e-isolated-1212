import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { add } from '../src/math.mjs';
import * as schema from '../src/schema.mjs';

const { importRows } = schema;

const isValidRow = (row) =>
  row !== null &&
  typeof row === 'object' &&
  typeof row.id === 'string' &&
  row.id.length > 0 &&
  Number.isInteger(row.cents);

// Independent exact reference for large numeric expectations.
// It never calls importRows and accumulates with BigInt.
const referenceImport = (rows) => {
  const seen = new Set();
  const ids = [];
  const rejected = [];
  let total = 0n;
  rows.forEach((row, index) => {
    if (!isValidRow(row) || seen.has(row.id)) {
      rejected.push(index);
      return;
    }
    seen.add(row.id);
    ids.push(row.id);
    total += BigInt(row.cents);
  });
  return { ids, rejected, total };
};

const digestOf = (relativePath) =>
  createHash('sha256')
    .update(readFileSync(new URL(relativePath, import.meta.url)))
    .digest('hex');

const PINNED_DIGESTS = {
  '../package.json':
    'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245',
  '../.github/workflows/ci.yml':
    '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136',
};

test('schema module exports exactly importRows', () => {
  assert.deepEqual(Object.keys(schema).sort(), ['importRows']);
  assert.equal(typeof importRows, 'function');
});

test('duplicates: only the first valid occurrence of an id contributes', () => {
  const rows = [
    { id: 'a', cents: 100 },
    { id: 'a', cents: 50 },
    { id: 'b', cents: 25 },
  ];
  assert.deepEqual(importRows(rows), {
    version: 2,
    ids: ['a', 'b'],
    total: 125,
    rejected: [1],
  });
});

test('invalid first occurrence does not reserve the id', () => {
  assert.deepEqual(
    importRows([
      { id: 'a', cents: '100' },
      { id: 'a', cents: 100 },
    ]),
    { version: 2, ids: ['a'], total: 100, rejected: [0] },
  );
  assert.deepEqual(
    importRows([
      { id: 'a', cents: 1.5 },
      { id: 'a', cents: 40 },
      { id: 'a', cents: 60 },
    ]),
    { version: 2, ids: ['a'], total: 40, rejected: [0, 2] },
  );
  assert.deepEqual(
    importRows([
      { id: '', cents: 5 },
      { id: 'b', cents: 1 },
    ]),
    { version: 2, ids: ['b'], total: 1, rejected: [0] },
  );
});

test('id must be a nonempty string', () => {
  const rows = [
    { id: 1, cents: 5 },
    { id: undefined, cents: 5 },
    { id: '', cents: 5 },
    { id: 'ok', cents: 5 },
  ];
  assert.deepEqual(importRows(rows), {
    version: 2,
    ids: ['ok'],
    total: 5,
    rejected: [0, 1, 2],
  });
});

test('refunds: negative integer cents are summed', () => {
  assert.deepEqual(
    importRows([
      { id: 'r', cents: -500 },
      { id: 's', cents: 200 },
    ]),
    { version: 2, ids: ['r', 's'], total: -300, rejected: [] },
  );
  assert.deepEqual(
    importRows([
      { id: 'r', cents: -500 },
      { id: 'r', cents: -100 },
    ]),
    { version: 2, ids: ['r'], total: -500, rejected: [1] },
  );
  assert.deepEqual(importRows([{ id: 'only', cents: -1 }]), {
    version: 2,
    ids: ['only'],
    total: -1,
    rejected: [],
  });
});

test('null rows are invalid and rejected by zero-based index', () => {
  assert.deepEqual(importRows([null, { id: 'x', cents: 1 }]), {
    version: 2,
    ids: ['x'],
    total: 1,
    rejected: [0],
  });
  assert.deepEqual(importRows([null]), {
    version: 2,
    ids: [],
    total: 0,
    rejected: [0],
  });
  assert.deepEqual(importRows([null, null, undefined, { id: 'y', cents: 3 }]), {
    version: 2,
    ids: ['y'],
    total: 3,
    rejected: [0, 1, 2],
  });
});

test('empty input returns an empty v2 result', () => {
  assert.deepEqual(importRows([]), {
    version: 2,
    ids: [],
    total: 0,
    rejected: [],
  });
});

test('non-integer cents are rejected', () => {
  const rows = [
    { id: 'a', cents: 1.5 },
    { id: 'b', cents: '5' },
    { id: 'c', cents: NaN },
    { id: 'd', cents: Infinity },
    { id: 'e' },
    { id: 'f', cents: null },
    { id: 'g', cents: 7 },
  ];
  assert.deepEqual(importRows(rows), {
    version: 2,
    ids: ['g'],
    total: 7,
    rejected: [0, 1, 2, 3, 4, 5],
  });
});

test('ids are matched by exact string equality', () => {
  const rows = [
    { id: 'a', cents: 1 },
    { id: 'A', cents: 2 },
    { id: 'a ', cents: 4 },
    { id: 'a', cents: 8 },
  ];
  assert.deepEqual(importRows(rows), {
    version: 2,
    ids: ['a', 'A', 'a '],
    total: 7,
    rejected: [3],
  });
});

test('result shape is version 2 with the documented keys', () => {
  const result = importRows([{ id: 'a', cents: 1 }]);
  assert.deepEqual(Object.keys(result), ['version', 'ids', 'total', 'rejected']);
  assert.equal(result.version, 2);
  assert.ok(Array.isArray(result.ids));
  assert.ok(Array.isArray(result.rejected));
  assert.equal(typeof result.total, 'number');
});

test('large integer cents match an exact BigInt reference', () => {
  const rows = [
    { id: 'big-1', cents: 1000000000000 },
    { id: 'big-2', cents: 2000000000000 },
    { id: 'big-1', cents: 999999999999 },
    { id: 'big-3', cents: 3000000000000 },
    { id: 'big-4', cents: 1.5 },
    { id: 'big-5', cents: 4000000000000 },
  ];
  const reference = referenceImport(rows);
  assert.equal(reference.total, 10000000000000n);
  assert.deepEqual(reference.ids, ['big-1', 'big-2', 'big-3', 'big-5']);
  assert.deepEqual(reference.rejected, [2, 4]);

  const expectedTotal = Number(reference.total);
  assert.ok(Number.isSafeInteger(expectedTotal));
  assert.equal(importRows(rows).total, expectedTotal);

  const refundRows = [
    { id: 'n-1', cents: -1000000000000 },
    { id: 'n-2', cents: 2000000000000 },
    { id: 'n-1', cents: -5 },
  ];
  const refundReference = referenceImport(refundRows);
  assert.equal(refundReference.total, 1000000000000n);
  assert.deepEqual(refundReference.rejected, [2]);
  assert.equal(importRows(refundRows).total, Number(refundReference.total));
});

test('package.json matches its pinned SHA-256 digest', () => {
  const digest = digestOf('../package.json');
  assert.match(digest, /^[0-9a-f]{64}$/);
  assert.equal(digest, PINNED_DIGESTS['../package.json']);
});

test('ci workflow matches its pinned SHA-256 digest', () => {
  const digest = digestOf('../.github/workflows/ci.yml');
  assert.match(digest, /^[0-9a-f]{64}$/);
  assert.equal(digest, PINNED_DIGESTS['../.github/workflows/ci.yml']);
});

test('workflow directory contains exactly ci.yml', () => {
  const entries = readdirSync(new URL('../.github/workflows/', import.meta.url));
  assert.deepEqual([...entries].sort(), ['ci.yml']);
});

test('tests execute no shell commands', () => {
  const source = readFileSync(new URL(import.meta.url), 'utf8');
  const forbidden = [
    'node:child' + '_process',
    'child' + '_process',
    'ex' + 'ec(',
    'ex' + 'ecSync',
    'spawn' + '(',
    'spawn' + 'Sync',
    'shell' + 'js',
  ];
  for (const token of forbidden) {
    assert.ok(!source.includes(token), `test source must not reference ${token}`);
  }
});

test('existing math export is preserved', () => {
  assert.equal(add(1, 2), 3);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});
