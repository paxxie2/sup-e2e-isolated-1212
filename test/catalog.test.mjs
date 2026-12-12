import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

for (const [file, field] of [['pack', 'unitsPerPack'], ['order', 'packsPerOrder']]) {
  test(`${field} is a positive safe integer`, () => {
    const data = JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
    assert.ok(Number.isSafeInteger(data[field]) && data[field] > 0);
  });
}
