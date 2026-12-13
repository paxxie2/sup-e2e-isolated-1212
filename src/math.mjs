export const add = (a, b) => a + b;

/**
 * Sums unique charge and refund amounts (in cents) keyed by non-empty string id.
 * Accepts safe integer cents (negative values represent refunds).
 * Accumulates exactly using BigInt and returns the exact Number sum;
 * throws RangeError if the final total cannot be represented exactly as a finite Number.
 */
export function sumUniqueCharges(events) {
  if (!Array.isArray(events)) {
    throw new TypeError('events must be an array');
  }

  const seenById = new Map();
  let total = 0n;

  for (const event of events) {
    if (event === null || typeof event !== 'object' || Array.isArray(event)) {
      throw new TypeError('each event must be a non-null object');
    }

    const { id, cents } = event;

    if (typeof id !== 'string' || id.length === 0) {
      throw new TypeError('event.id must be a non-empty string');
    }

    if (typeof cents !== 'number' || !Number.isSafeInteger(cents)) {
      throw new TypeError('event.cents must be a safe integer');
    }

    if (seenById.has(id)) {
      if (seenById.get(id) !== cents) {
        throw new TypeError(`conflicting cents for charge id "${id}"`);
      }
      continue;
    }

    seenById.set(id, cents);
    total += BigInt(cents);
  }

  const numericTotal = Number(total);
  if (!Number.isFinite(numericTotal) || BigInt(numericTotal) !== total) {
    throw new RangeError('total cents cannot be represented exactly as a Number');
  }

  return numericTotal;
}

