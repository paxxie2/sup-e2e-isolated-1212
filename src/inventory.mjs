const ASCII_ALNUM_RE = /^[A-Za-z0-9]+$/;
const SIGNED_INT_RE = /^[+-]?\d+$/;
const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);
const MIN_SAFE_BIGINT = BigInt(Number.MIN_SAFE_INTEGER);

/**
 * Parses CSV-like inventory delta lines (`eventId,sku,delta`), deduplicating
 * identical events, rejecting conflicts or malformed lines, and accumulating
 * exact per-SKU totals.
 *
 * @param {string} text
 * @returns {{ totals: Record<string, number | bigint>, errors: number[] }}
 */
export function importInventory(text) {
  const errors = [];
  const seen = new Map();
  const totalsMap = new Map();

  const lines = text.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const lineNumber = i + 1;
    const line = lines[i];

    if (line.trim() === "") {
      continue;
    }

    const parts = line.split(",");
    if (parts.length !== 3) {
      errors.push(lineNumber);
      continue;
    }

    const [eventId, sku, rawDelta] = parts;
    if (
      !ASCII_ALNUM_RE.test(eventId) ||
      !ASCII_ALNUM_RE.test(sku) ||
      !SIGNED_INT_RE.test(rawDelta)
    ) {
      errors.push(lineNumber);
      continue;
    }

    const delta = BigInt(rawDelta);
    if (delta < MIN_SAFE_BIGINT || delta > MAX_SAFE_BIGINT) {
      errors.push(lineNumber);
      continue;
    }

    if (seen.has(eventId)) {
      const prev = seen.get(eventId);
      if (prev.sku === sku && prev.delta === delta) {
        continue;
      }
      errors.push(lineNumber);
      continue;
    }

    seen.set(eventId, { sku, delta });
    totalsMap.set(sku, (totalsMap.get(sku) ?? 0n) + delta);
  }

  const totals = {};
  for (const [sku, sum] of totalsMap) {
    totals[sku] =
      sum >= MIN_SAFE_BIGINT && sum <= MAX_SAFE_BIGINT ? Number(sum) : sum;
  }

  return { totals, errors };
}
