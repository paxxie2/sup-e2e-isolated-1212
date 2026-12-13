export const add = (a, b) => a + b;

export function sumUniqueCharges(events) {
  if (!Array.isArray(events)) {
    throw new TypeError('events must be an array');
  }

  const seen = new Map();
  let total = 0;

  for (let i = 0; i < events.length; i += 1) {
    const event = events[i];
    if (event === null || typeof event !== 'object' || Array.isArray(event)) {
      throw new TypeError(`events[${i}] must be a non-null object`);
    }

    const { id, cents } = event;
    if (typeof id !== 'string' || id.length === 0) {
      throw new TypeError(`events[${i}].id must be a non-empty string`);
    }

    if (typeof cents !== 'number' || !Number.isSafeInteger(cents) || cents < 0) {
      throw new TypeError(`events[${i}].cents must be a non-negative safe integer`);
    }

    if (seen.has(id)) {
      if (seen.get(id) !== cents) {
        throw new TypeError(`conflicting cents for event id "${id}"`);
      }
      continue;
    }

    if (cents > Number.MAX_SAFE_INTEGER - total) {
      throw new RangeError('total cents exceeds Number.MAX_SAFE_INTEGER');
    }

    seen.set(id, cents);
    total += cents;
  }

  return total;
}
