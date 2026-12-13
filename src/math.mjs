export const add = (a, b) => a + b;

const MAX_SAFE_RANGE = BigInt(Number.MAX_SAFE_INTEGER);

/**
 * Returns max - min for a non-empty dense array of safe integers without mutating input.
 */
export function integerRange(values) {
  if (!Array.isArray(values) || values.length === 0) {
    throw new TypeError('values must be a non-empty dense array of safe integers');
  }

  let min = 0;
  let max = 0;

  for (let i = 0; i < values.length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError('values must not be a sparse array');
    }

    const value = values[i];
    if (!Number.isSafeInteger(value)) {
      throw new TypeError('all elements must be safe integers');
    }

    if (i === 0) {
      min = value;
      max = value;
    } else {
      if (value < min) min = value;
      if (value > max) max = value;
    }
  }

  // Use BigInt subtraction so large spans near safe-integer bounds never lose precision.
  const range = BigInt(max) - BigInt(min);
  if (range > MAX_SAFE_RANGE) {
    throw new RangeError('integer range exceeds Number.MAX_SAFE_INTEGER');
  }

  return Number(range);
}

