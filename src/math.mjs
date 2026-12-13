export const add = (a, b) => a + b;

const countMatchingSafeIntegers = (values, predicate) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be a dense array of safe integers');
  }

  let count = 0;
  for (let i = 0; i < values.length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`values must not contain holes at index ${i}`);
    }
    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`values[${i}] must be a safe integer`);
    }
    if (predicate(value)) {
      count += 1;
    }
  }

  return count;
};

export const countPositiveMultiplesOfThirteen = (values) =>
  countMatchingSafeIntegers(values, (value) => value > 0 && value % 13 === 0);

export const countNegativeMultiplesOfThirteen = (values) =>
  countMatchingSafeIntegers(values, (value) => value < 0 && value % 13 === 0);

export const countPositiveNonMultiplesOfThirteen = (values) =>
  countMatchingSafeIntegers(values, (value) => value > 0 && value % 13 !== 0);

export const countNegativeNonMultiplesOfThirteen = (values) =>
  countMatchingSafeIntegers(values, (value) => value < 0 && value % 13 !== 0);

