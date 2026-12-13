export const add = (a, b) => a + b;

export const countPositiveMultiplesOfFiftyThree = (values) => {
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

    if (value > 0 && value % 53 === 0) {
      count += 1;
    }
  }

  return count;
};
