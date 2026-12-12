export const add = (a, b) => a + b;

export const countNegativeEvenIntegers = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array');
  }

  let count = 0;
  const { length } = values;

  for (let i = 0; i < length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`values[${i}] must not be a sparse hole`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`values[${i}] must be a safe integer`);
    }

    if (value < 0 && value % 2 === 0) {
      count += 1;
    }
  }

  return count;
};

