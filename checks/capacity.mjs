import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('a full order fits into a 100-unit crate', () => {
  const { unitsPerPack } = JSON.parse(readFileSync(new URL('../data/pack.json', import.meta.url)));
  const { packsPerOrder } = JSON.parse(readFileSync(new URL('../data/order.json', import.meta.url)));
  const units = unitsPerPack * packsPerOrder;
  assert.ok(units <= 100, `Expected at most 100 units, received ${units}`);
});
