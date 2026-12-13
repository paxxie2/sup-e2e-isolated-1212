export const add = (a, b) => a + b;

/**
 * Counts elements in a dense array of safe integers matching a predicate.
 * Each own index is read once in sequential order.
 *
 * @param {number[]} values
 * @param {(value: number) => boolean} predicate
 * @returns {number}
 */
function countSafeIntegerMultiples(values, predicate) {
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

    if (predicate(value)) {
      count += 1;
    }
  }

  return count;
}

/**
 * Counts elements in a dense array of safe integers that are strictly positive
 * and divisible by 43.
 *
 * @param {number[]} values
 * @returns {number}
 */
export function countPositiveMultiplesOfFortyThree(values) {
  return countSafeIntegerMultiples(values, (value) => value > 0 && value % 43 === 0);
}

/**
 * Counts elements in a dense array of safe integers that are strictly negative
 * and divisible by 43.
 *
 * @param {number[]} values
 * @returns {number}
 */
export function countNegativeMultiplesOfFortyThree(values) {
  return countSafeIntegerMultiples(values, (value) => value < 0 && value % 43 === 0);
}

/**
 * Counts elements in a dense array of safe integers that are strictly positive
 * and not divisible by 43.
 *
 * @param {number[]} values
 * @returns {number}
 */
export function countPositiveNonMultiplesOfFortyThree(values) {
  return countSafeIntegerMultiples(values, (value) => value > 0 && value % 43 !== 0);
}

/**
 * Counts elements in a dense array of safe integers that are strictly negative
 * and not divisible by 43.
 *
 * @param {number[]} values
 * @returns {number}
 */
export function countNegativeNonMultiplesOfFortyThree(values) {
  return countSafeIntegerMultiples(values, (value) => value < 0 && value % 43 !== 0);
}
