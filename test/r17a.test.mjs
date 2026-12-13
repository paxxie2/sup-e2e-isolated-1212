import assert from 'node:assert/strict';
import test from 'node:test';
import { sumEvents } from '../src/math.mjs';

test('sumEvents counts only the first occurrence of each id', () => {
  const events = [
    { id: 'a', cents: 100 },
    { id: 'b', cents: 250 },
    { id: 'a', cents: 100 }
  ];
  assert.equal(sumEvents(events), 350);
});

test('sumEvents returns zero for empty input', () => {
  assert.equal(sumEvents([]), 0);
});
