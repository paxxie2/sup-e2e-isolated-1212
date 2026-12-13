import test from "node:test";
import assert from "node:assert/strict";
import { importInventory } from "../src/inventory.mjs";

test("ticket example: deduplicates identical repeat and sums distinct events", () => {
  const result = importInventory("a,A,4\nb,A,-1\na,A,4");
  assert.deepEqual(result, {
    totals: { A: 3 },
    errors: [],
  });
});

test("empty and whitespace-only inputs produce empty totals and no errors", () => {
  for (const input of ["", "\n\n", "   \r\n\t\r\n  "]) {
    const result = importInventory(input);
    assert.deepEqual(result, {
      totals: {},
      errors: [],
    });
  }
});

test("CRLF line endings with blank and invalid lines preserve 1-based original line numbers", () => {
  const input = [
    "a,A,10",
    "",
    "bad-line",
    "   \t  ",
    "b,B,-3",
    "c,A,bad",
    "",
  ].join("\r\n");

  const result = importInventory(input);
  assert.deepEqual(result, {
    totals: { A: 10, B: -3 },
    errors: [3, 6],
  });
});

test("handles negative deltas, explicit + sign, -0 normalization, and net negative/zero totals", () => {
  const input = [
    "e1,P,+5",
    "e2,N,3",
    "e3,N,-10",
    "e4,Z,-0",
    "e5,W,5",
    "e6,W,-5",
  ].join("\n");

  const result = importInventory(input);
  assert.deepEqual(result, {
    totals: { P: 5, N: -7, Z: 0, W: 0 },
    errors: [],
  });
  assert.ok(Object.is(result.totals.Z, 0));
  assert.ok(Object.is(result.totals.W, 0));
});

test("duplicate eventId: ignores identical or equivalent-sign repeats, rejects conflicts, keeps first valid record authoritative", () => {
  const identicalAndSigned = importInventory("a,A,+4\na,A,4\nb,Z,-0\nb,Z,0\nb,Z,+0");
  assert.deepEqual(identicalAndSigned, {
    totals: { A: 4, Z: 0 },
    errors: [],
  });
  assert.ok(Object.is(identicalAndSigned.totals.Z, 0));

  const conflictThenMatch = importInventory([
    "a,A,4",
    "a,B,4",
    "a,A,5",
    "a,A,4",
    "a,A,+4",
  ].join("\n"));

  assert.deepEqual(conflictThenMatch, {
    totals: { A: 4 },
    errors: [2, 3],
  });
});

test("rejects malformed lines with exact 1-based line numbers and does not apply them", () => {
  const invalidLines = [
    "a,A",
    "a,A,1,extra",
    " a,A,1",
    "a, A,1",
    "a,A, 1",
    "a-1,A,1",
    "a_1,A,1",
    "é,A,1",
    "a,SKU-1,1",
    "a,货品,1",
    "a,A,1.5",
    "a,A,1e2",
    "a,A,0x10",
    "a,A,",
    "a,A,abc",
    "a,A,9007199254740992",
    "a,A,-9007199254740992",
    "a,A,99999999999999999999999",
  ];

  const input = [...invalidLines, "ok,V,7"].join("\n");
  const expectedErrors = invalidLines.map((_, idx) => idx + 1);

  const result = importInventory(input);
  assert.deepEqual(result, {
    totals: { V: 7 },
    errors: expectedErrors,
  });
});

test("malformed line does not register its eventId", () => {
  const input = [
    "e1,A,bad",
    "e1,A,5",
    "e1,A,5",
    "e1,A,6",
  ].join("\n");

  const result = importInventory(input);
  assert.deepEqual(result, {
    totals: { A: 5 },
    errors: [1, 4],
  });
});

test("BigInt intermediate accumulation avoids precision loss across safe integer boundary", () => {
  const positiveCross = importInventory("a,A,9007199254740991\nb,A,2\nc,A,-9007199254740991");
  assert.deepEqual(positiveCross, {
    totals: { A: 2 },
    errors: [],
  });
  assert.equal(typeof positiveCross.totals.A, "number");

  const negativeCross = importInventory("a,A,-9007199254740991\nb,A,-2\nc,A,9007199254740991");
  assert.deepEqual(negativeCross, {
    totals: { A: -2 },
    errors: [],
  });
  assert.equal(typeof negativeCross.totals.A, "number");

  const beyondSafeFinal = importInventory("a,A,9007199254740991\nb,A,2");
  assert.equal(beyondSafeFinal.totals.A, 9007199254740993n);
  assert.equal(typeof beyondSafeFinal.totals.A, "bigint");
  assert.deepEqual(beyondSafeFinal.errors, []);
});

test("safe integer boundary deltas and Object.prototype-named SKUs", () => {
  const boundary = importInventory([
    "e1,MAX,9007199254740991",
    "e2,MIN,-9007199254740991",
  ].join("\n"));

  assert.deepEqual(boundary, {
    totals: {
      MAX: 9007199254740991,
      MIN: -9007199254740991,
    },
    errors: [],
  });
  assert.equal(typeof boundary.totals.MAX, "number");
  assert.equal(typeof boundary.totals.MIN, "number");

  const protoSkus = importInventory([
    "toString,toString,5",
    "toString,toString,5",
    "constructor,constructor,-2",
    "constructor,constructor,99",
  ].join("\n"));

  assert.deepEqual(protoSkus, {
    totals: {
      toString: 5,
      constructor: -2,
    },
    errors: [4],
  });
  assert.equal(Object.hasOwn(protoSkus.totals, "toString"), true);
  assert.equal(Object.hasOwn(protoSkus.totals, "constructor"), true);
});
