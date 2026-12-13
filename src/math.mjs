export const add = (a, b) => a + b;

/**
 * Counts elements in a dense array of safe integers that are strictly positive
 * and divisible by 43.
 *
 * @param {number[]} values
 * @returns {number}
 */
export function countPositiveMultiplesOfFortyThree(values) {
  if (!Array.isArray(values)) {
    throw new TypeError('Expected an array of safe integers');
  }

  let count = 0;

  for (let index = 0; index < values.length; index += 1) {
    if (!Object.hasOwn(values, index)) {
      throw new TypeError(`Expected dense array without hole at index ${index}`);
    }

    const value = values[index];

    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`Expected safe integer at index ${index}`);
    }

    if (value > 0 && value % 43 === 0) {
      count += 1;
    }
  }

  return count;
}
