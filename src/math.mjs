export const add = (a, b) => a + b;

const countSafeIntegerMatches = (values, predicate) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be a dense array of safe integers');
  }

  let count = 0;
  for (let i = 0, len = values.length; i < len; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`values must not contain holes (missing index ${i})`);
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

export const countPositiveMultiplesOfFiftyThree = (values) =>
  countSafeIntegerMatches(values, (value) => value > 0 && value % 53 === 0);

export const countNegativeMultiplesOfFiftyThree = (values) =>
  countSafeIntegerMatches(values, (value) => value < 0 && value % 53 === 0);

export const countPositiveNonMultiplesOfFiftyThree = (values) =>
  countSafeIntegerMatches(values, (value) => value > 0 && value % 53 !== 0);

export const countNegativeNonMultiplesOfFiftyThree = (values) =>
  countSafeIntegerMatches(values, (value) => value < 0 && value % 53 !== 0);
