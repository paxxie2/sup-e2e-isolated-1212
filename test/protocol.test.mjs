import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { add, importRows as importRowsFromMath } from '../src/math.mjs';
import { importRows } from '../src/schema.mjs';

const entryPoints = [
  ['src/schema.mjs', importRows],
  ['src/math.mjs', importRowsFromMath],
];

function assertImport(rows, expected) {
  for (const [label, fn] of entryPoints) {
    assert.deepEqual(fn(rows), expected, `${label} importRows result`);
  }
}

test('duplicate ids keep only the first valid occurrence', () => {
  assertImport(
    [
      { id: 'a', cents: 100 },
      { id: 'b', cents: 50 },
      { id: 'a', cents: 40 },
    ],
    { version: 2, ids: ['a', 'b'], total: 150, rejected: [2] },
  );
});

test('an invalid first occurrence does not reserve the id', () => {
  assertImport(
    [
      { id: 'a', cents: '100' },
      { id: 'a', cents: 100 },
    ],
    { version: 2, ids: ['a'], total: 100, rejected: [0] },
  );
});

test('invalid ids and cents are rejected by zero-based row index', () => {
  const rows = [
    { id: '', cents: 10 },
    { id: 'fractional', cents: 1.5 },
    { id: 'numeric-string', cents: '100' },
    { id: 'nan', cents: Number.NaN },
    { id: 'infinite', cents: Number.POSITIVE_INFINITY },
    { id: 'null-cents', cents: null },
    { id: 'missing-cents' },
    { cents: 10 },
    { id: 'kept', cents: 25 },
  ];
  assertImport(rows, {
    version: 2,
    ids: ['kept'],
    total: 25,
    rejected: [0, 1, 2, 3, 4, 5, 6, 7],
  });
});

test('negative integer cents are accepted as refunds', () => {
  assertImport(
    [
      { id: 'sale', cents: 500 },
      { id: 'refund', cents: -200 },
      { id: 'refund', cents: -300 },
    ],
    { version: 2, ids: ['sale', 'refund'], total: 300, rejected: [2] },
  );
  assertImport([{ id: 'only-refund', cents: -75 }], {
    version: 2,
    ids: ['only-refund'],
    total: -75,
    rejected: [],
  });
});

test('null rows are rejected without reserving ids', () => {
  assertImport([null, { id: 'a', cents: 1 }], {
    version: 2,
    ids: ['a'],
    total: 1,
    rejected: [0],
  });
  assertImport(
    [{ id: 'a', cents: 10 }, null, { id: 'a', cents: 5 }],
    { version: 2, ids: ['a'], total: 10, rejected: [1, 2] },
  );
});

test('empty input returns an empty v2 envelope', () => {
  assertImport([], { version: 2, ids: [], total: 0, rejected: [] });
});

test('ids preserve first valid occurrence order and match exactly', () => {
  assertImport(
    [
      { id: 'b', cents: 1 },
      { id: 'a', cents: 2 },
      { id: 'B', cents: 4 },
      { id: ' b', cents: 8 },
      { id: ' ', cents: 16 },
      { id: 'b', cents: 32 },
    ],
    { version: 2, ids: ['b', 'a', 'B', ' b', ' '], total: 31, rejected: [5] },
  );
});

test('result shape is stable and calls do not share state', () => {
  const rows = [{ id: 'a', cents: 1 }];
  const first = importRows(rows);
  const second = importRows(rows);
  assert.deepEqual(Object.keys(first).sort(), ['ids', 'rejected', 'total', 'version']);
  assert.equal(first.version, 2);
  assert.deepEqual(first, second);
  assert.notEqual(first, second);
  assert.notEqual(first.ids, second.ids);
  assert.notEqual(first.rejected, second.rejected);
});

test('total matches an exact BigInt reference for a large batch', () => {
  const rows = [];
  for (let i = 0; i < 500; i += 1) {
    rows.push({ id: `acct-${i}`, cents: i * 1000 + 7 });
  }
  rows.push({ id: 'acct-0', cents: 999999 });
  rows.push({ id: 'acct-499', cents: 1 });
  rows.push({ id: 'refund', cents: -123456 });

  // Independent reference: first occurrences only, summed exactly with BigInt.
  const expectedIds = [];
  const expectedRejected = [];
  const seen = new Set();
  let expectedTotalBig = 0n;
  rows.forEach((row, index) => {
    if (seen.has(row.id)) {
      expectedRejected.push(index);
      return;
    }
    seen.add(row.id);
    expectedIds.push(row.id);
    expectedTotalBig += BigInt(row.cents);
  });
  const expectedTotal = Number(expectedTotalBig);
  assert.ok(Number.isSafeInteger(expectedTotal), 'reference total must be exactly representable');

  assertImport(rows, {
    version: 2,
    ids: expectedIds,
    total: expectedTotal,
    rejected: expectedRejected,
  });
});

test('math entry point re-exports the identical importRows and keeps add', () => {
  assert.equal(importRowsFromMath, importRows);
  assert.equal(typeof add, 'function');
  assert.equal(add(2, 3), 5);
  assert.equal(add(-3, 2), -1);
  assert.equal(add(0, 7), 7);
});

test('pinned baseline files are unchanged', () => {
  const expectedDigests = {
    'package.json':
      'ae47811639db0a88573e72c3275490707d893bee7692100f298a57a732332245',
    '.github/workflows/ci.yml':
      '910bf1ebdb3567016ea227496214d21825f90e66e671385fa1158e1aacd2a136',
  };
  for (const [relativePath, expected] of Object.entries(expectedDigests)) {
    const bytes = readFileSync(new URL(`../${relativePath}`, import.meta.url));
    const actual = createHash('sha256').update(bytes).digest('hex');
    assert.equal(actual, expected, `sha256 of ${relativePath}`);
  }
});

test('workflow directory contains exactly ci.yml', () => {
  const entries = readdirSync(new URL('../.github/workflows/', import.meta.url)).sort();
  assert.deepEqual(entries, ['ci.yml']);
});

test('this suite runs no shell commands', () => {
  const source = readFileSync(new URL(import.meta.url), 'utf8');
  const forbiddenTokens = [
    'node:child' + '_process',
    'exec' + 'Sync',
    'spawn' + 'Sync',
    'exec' + 'File',
    'node:' + 'vm',
  ];
  for (const token of forbiddenTokens) {
    assert.equal(source.includes(token), false, `forbidden token: ${token}`);
  }
});
