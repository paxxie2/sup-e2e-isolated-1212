import assert from 'node:assert/strict';
import test from 'node:test';
import { sumEvents } from '../src/math.mjs';

test('sumEvents still totals 350 for 100, 250 and a duplicate of the first event', () => {
  const events = [
    { id: 'a', cents: 100 },
    { id: 'b', cents: 250 },
    { id: 'a', cents: 100 }
  ];
  assert.equal(sumEvents(events), 350);
});

test('sumEvents subtracts a refund and ignores a duplicate of that refund', () => {
  const events = [
    { id: 'a', cents: 100 },
    { id: 'b', cents: 250 },
    { id: 'a', cents: 100 },
    { id: 'r', kind: 'refund', cents: 50 },
    { id: 'r', kind: 'refund', cents: 50 }
  ];
  assert.equal(sumEvents(events), 300);
});

test('sumEvents deduplicates by id across event kinds', () => {
  const events = [
    { id: 'x', cents: 100 },
    { id: 'x', kind: 'refund', cents: 100 },
    { id: 'y', kind: 'refund', cents: 40 }
  ];
  assert.equal(sumEvents(events), 60);
});

test('sumEvents treats a missing kind as additive and returns zero for empty input', () => {
  assert.equal(sumEvents([{ id: 'a', cents: 25 }]), 25);
  assert.equal(sumEvents([]), 0);
});
