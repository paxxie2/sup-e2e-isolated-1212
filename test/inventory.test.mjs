import test from "node:test";
import assert from "node:assert/strict";
import { importInventory } from "../src/inventory.mjs";

function assertResult(actual, expectedTotals, expectedErrorLines = []) {
  assert.equal(typeof actual, "object");
  assert.notEqual(actual, null);
  assert.deepEqual(Object.keys(actual).sort(), ["errors", "totals"]);
  assert.equal(typeof actual.totals, "object");
  assert.notEqual(actual.totals, null);
  assert.deepEqual(actual.totals, expectedTotals);
  assert.ok(Array.isArray(actual.errors));
  assert.deepEqual(actual.errors, expectedErrorLines);
}

test("requirement example: deduplicates identical event and aggregates deltas", () => {
  const result = importInventory("a,A,4\nb,A,-1\na,A,4");
  assertResult(result, { A: 3 }, []);
});

test("handles CRLF, blank lines, and whitespace-only lines while preserving 1-based error line numbers", () => {
  const input = [
    "",
    "   \t  ",
    "e1,SKU1,5",
    "",
    "badrow",
    "  ",
    "e2,SKU1,notanumber",
    "e3,SKU1,-2",
    "\t",
    "",
  ].join("\r\n");

  const result = importInventory(input);
  assertResult(result, { SKU1: 3 }, [5, 7]);
});

test("handles negative deltas, explicit + sign, -0 normalization, multi-SKU aggregation, and zero-sum retention", () => {
  const input = [
    "e1,A,+10",
    "e2,A,-3",
    "e3,B,-5",
    "e4,X,-0",
    "e5,Y,+0",
    "e6,Z,5",
    "e7,Z,-5",
  ].join("\n");

  const result = importInventory(input);
  assertResult(result, { A: 7, B: -5, X: 0, Y: 0, Z: 0 }, []);
  assert.ok(Object.is(result.totals.X, 0));
  assert.ok(Object.is(result.totals.Y, 0));
  assert.ok(Object.is(result.totals.Z, 0));
  assert.equal(Object.hasOwn(result.totals, "Z"), true);
});

test("deduplication: ignores exact duplicates including +4 vs 4", () => {
  const input = [
    "e1,A,4",
    "e1,A,+4",
    "e1,A,4",
    "e2,B,-0",
    "e2,B,0",
  ].join("\n");

  const result = importInventory(input);
  assertResult(result, { A: 4, B: 0 }, []);
  assert.ok(Object.is(result.totals.B, 0));
});

test("deduplication: rejects conflicting duplicate eventId without mutating totals or overwriting first valid record", () => {
  const input = [
    "e1,A,4",
    "e1,B,4",
    "e1,A,4",
    "e2,C,10",
    "e2,C,11",
    "e2,C,+10",
  ].join("\n");

  const result = importInventory(input);
  assertResult(result, { A: 4, C: 10 }, [2, 5]);
  assert.equal(Object.hasOwn(result.totals, "B"), false);
});

test("deduplication: invalid first occurrence does not occupy seen so later valid row with same eventId succeeds", () => {
  const input = [
    "e1,A,notanumber",
    "e1,bad_sku,4",
    "e1,A,10",
    "e1,A,10",
    "e1,B,10",
  ].join("\n");

  const result = importInventory(input);
  assertResult(result, { A: 10 }, [1, 2, 5]);
});

test("malformed rows: rejects missing and extra columns", () => {
  const input = [
    "e1",
    "e2,A",
    "e3,A,4,extra",
    "e4,A,4,",
    "e5,A,2",
  ].join("\n");

  const result = importInventory(input);
  assertResult(result, { A: 2 }, [1, 2, 3, 4]);
});

test("malformed rows: rejects non-ASCII or non-alphanumeric eventId and sku", () => {
  const input = [
    "e 1,A,1",
    " e2,A,1",
    "e3,A 1,1",
    "e4, A,1",
    "e-5,A,1",
    "e6,A-1,1",
    "e_7,A,1",
    "e8,A_1,1",
    "é9,A,1",
    "e10,Ä,1",
    ",A,1",
    "e11,,1",
    "evt12,Sku09,3",
  ].join("\n");

  const result = importInventory(input);
  assertResult(
    result,
    { Sku09: 3 },
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
});

test("malformed rows: rejects non-integer deltas", () => {
  const input = [
    "e1,A,1.5",
    "e2,A,1e2",
    "e3,A, 4",
    "e4,A,4 ",
    "e5,A,",
    "e6,A,NaN",
    "e7,A,Infinity",
    "e8,A,-Infinity",
    "e9,A,0x10",
    "e10,A,+",
    "e11,A,-",
    "e12,A,6",
  ].join("\n");

  const result = importInventory(input);
  assertResult(result, { A: 6 }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
});

test("malformed rows: rejects unsafe integer deltas and accepts safe integer boundaries", () => {
  const unsafeInput = [
    "u1,U,9007199254740992",
    "u2,U,9007199254740993",
    "u3,U,-9007199254740992",
  ].join("\n");
  assertResult(importInventory(unsafeInput), {}, [1, 2, 3]);

  const safeInput = [
    "s1,MAX,9007199254740991",
    "s2,MIN,-9007199254740991",
    "s3,ZERO,9007199254740991",
    "s4,ZERO,-9007199254740991",
  ].join("\n");
  const safeResult = importInventory(safeInput);
  assertResult(
    safeResult,
    {
      MAX: Number.MAX_SAFE_INTEGER,
      MIN: Number.MIN_SAFE_INTEGER,
      ZERO: 0,
    },
    [],
  );
  assert.ok(Object.is(safeResult.totals.ZERO, 0));
});

test("handles prototype-named SKUs and eventIds safely without prototype collision", () => {
  const input = [
    "constructor,constructor,2",
    "toString,toString,5",
    "constructor,constructor,2",
    "constructor,toString,9",
    "e1,constructor,-1",
    "e2,valueOf,3",
  ].join("\n");

  const result = importInventory(input);
  assertResult(result, { constructor: 1, toString: 5, valueOf: 3 }, [4]);
  assert.equal(Object.hasOwn(result.totals, "constructor"), true);
  assert.equal(Object.hasOwn(result.totals, "toString"), true);
  assert.equal(Object.hasOwn(result.totals, "valueOf"), true);
  assert.equal(result.totals.constructor, 1);
  assert.equal(result.totals.toString, 5);
  assert.equal(result.totals.valueOf, 3);
});

test("handles empty input and blank-line-only input", () => {
  assertResult(importInventory(""), {}, []);
  assertResult(importInventory("\r\n\n   \t\r\n"), {}, []);
});

test("accumulates per SKU with BigInt to avoid intermediate Number precision loss", () => {
  const positiveOverflow = [
    "a,A,9007199254740991",
    "b,A,2",
    "c,A,-9007199254740991",
  ].join("\n");
  const posResult = importInventory(positiveOverflow);
  assertResult(posResult, { A: 2 }, []);
  assert.equal(typeof posResult.totals.A, "number");

  const negativeOverflow = [
    "a,B,-9007199254740991",
    "b,B,-2",
    "c,B,9007199254740991",
  ].join("\n");
  const negResult = importInventory(negativeOverflow);
  assertResult(negResult, { B: -2 }, []);
  assert.equal(typeof negResult.totals.B, "number");
});

test("preserves BigInt when final aggregated SKU total exceeds safe integer bounds", () => {
  const positiveFinalOverflow = importInventory("a,A,9007199254740991\nb,A,2");
  assertResult(positiveFinalOverflow, { A: 9007199254740993n }, []);
  assert.equal(typeof positiveFinalOverflow.totals.A, "bigint");

  const negativeFinalOverflow = importInventory("a,B,-9007199254740991\nb,B,-2");
  assertResult(negativeFinalOverflow, { B: -9007199254740993n }, []);
  assert.equal(typeof negativeFinalOverflow.totals.B, "bigint");
});
