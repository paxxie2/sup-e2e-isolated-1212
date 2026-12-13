export const add = (a, b) => a + b;

/**
 * Count the number of distinct squares among a dense array of safe integers.
 * @param {number[]} values
 * @returns {number}
 */
export const countDistinctSquares = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be a dense array of safe integers');
  }

  const distinctMagnitudes = new Set();

  for (let i = 0; i < values.length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError('values must not contain sparse array holes');
    }

    const value = values[i];
    if (!Number.isSafeInteger(value)) {
      throw new TypeError('values must contain only safe integers');
    }

    // Use |value| because safe integers are symmetric around 0 and squaring overflows Number.MAX_SAFE_INTEGER.
    distinctMagnitudes.add(Math.abs(value));
  }

  return distinctMagnitudes.size;
};
