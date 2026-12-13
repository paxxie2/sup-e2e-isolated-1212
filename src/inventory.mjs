const ID_SKU_RE = /^[A-Za-z0-9]+$/;
const DELTA_RE = /^[+-]?\d+$/;
const MIN_SAFE = BigInt(Number.MIN_SAFE_INTEGER);
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

/**
 * Parses CSV inventory event lines, validates fields and safe integer bounds,
 * deduplicates identical events, rejects conflicting event IDs, and aggregates
 * delta totals per SKU.
 *
 * Returns `number` for per-SKU totals within `[Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]`
 * and preserves `bigint` for totals outside that safe integer range.
 *
 * @param {string} text - Raw inventory event CSV text.
 * @returns {{ totals: Record<string, number | bigint>, errors: number[] }} Aggregated SKU totals and 1-based invalid line numbers.
 */
export function importInventory(text) {
  const bigTotals = new Map();
  const errors = [];
  const seen = new Map();

  if (text === "") {
    return { totals: {}, errors };
  }

  const lines = text.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const lineNo = index + 1;
    const line = lines[index];

    if (line.trim() === "") {
      continue;
    }

    const parts = line.split(",");
    if (parts.length !== 3) {
      errors.push(lineNo);
      continue;
    }

    const [eventId, sku, deltaStr] = parts;
    if (!ID_SKU_RE.test(eventId) || !ID_SKU_RE.test(sku) || !DELTA_RE.test(deltaStr)) {
      errors.push(lineNo);
      continue;
    }

    const bigDelta = BigInt(deltaStr);
    if (bigDelta < MIN_SAFE || bigDelta > MAX_SAFE) {
      errors.push(lineNo);
      continue;
    }

    if (seen.has(eventId)) {
      const prev = seen.get(eventId);
      if (prev.sku === sku && prev.delta === bigDelta) {
        continue;
      }
      errors.push(lineNo);
      continue;
    }

    seen.set(eventId, { sku, delta: bigDelta });
    bigTotals.set(sku, (bigTotals.get(sku) ?? 0n) + bigDelta);
  }

  const totals = {};
  for (const [sku, sum] of bigTotals) {
    if (sum < MIN_SAFE || sum > MAX_SAFE) {
      totals[sku] = sum;
    } else {
      const num = Number(sum);
      totals[sku] = num === 0 ? 0 : num;
    }
  }

  return { totals, errors };
}
