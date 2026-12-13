export const add = (a, b) => a + b;

export function countDistinctMagnitudes(values) {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array');
  }

  const magnitudes = new Set();
  for (let i = 0; i < values.length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError('values must be a dense array');
    }

    const value = values[i];
    if (!Number.isSafeInteger(value)) {
      throw new TypeError('values must contain only safe integers');
    }

    magnitudes.add(Math.abs(value));
  }

  return magnitudes.size;
}
