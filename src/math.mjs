export const add = (a, b) => a + b;

/**
 * Counts elements in a dense safe-integer array that satisfy a predicate.
 * @param {number[]} values
 * @param {(value: number) => boolean} predicate
 * @returns {number}
 */
const countMatchingSafeIntegers = (values, predicate) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array');
  }

  const { length } = values;
  let count = 0;

  for (let index = 0; index < length; index += 1) {
    if (!Object.hasOwn(values, index)) {
      throw new TypeError(`values[${index}] must not be a hole`);
    }

    const value = values[index];
    if (!Number.isSafeInteger(value)) {
      throw new TypeError(`values[${index}] must be a safe integer`);
    }

    if (predicate(value)) {
      count += 1;
    }
  }

  return count;
};

/**
 * Counts elements in a dense safe-integer array that are strictly positive multiples of 5.
 * @param {number[]} values
 * @returns {number}
 */
export const countPositiveMultiplesOfFive = (values) =>
  countMatchingSafeIntegers(values, (value) => value > 0 && value % 5 === 0);

/**
 * Counts elements in a dense safe-integer array that are strictly negative multiples of 5.
 * @param {number[]} values
 * @returns {number}
 */
export const countNegativeMultiplesOfFive = (values) =>
  countMatchingSafeIntegers(values, (value) => value < 0 && value % 5 === 0);

/**
 * Counts elements in a dense safe-integer array that are strictly positive integers not divisible by 5.
 * @param {number[]} values
 * @returns {number}
 */
export const countPositiveNonMultiplesOfFive = (values) =>
  countMatchingSafeIntegers(values, (value) => value > 0 && value % 5 !== 0);

/**
 * Counts elements in a dense safe-integer array that are strictly negative integers not divisible by 5.
 * @param {number[]} values
 * @returns {number}
 */
export const countNegativeNonMultiplesOfFive = (values) =>
  countMatchingSafeIntegers(values, (value) => value < 0 && value % 5 !== 0);
