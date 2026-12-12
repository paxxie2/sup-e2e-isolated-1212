export const add = (a, b) => a + b;

export const countNegativeOddIntegers = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('Expected an array of safe integers');
  }

  let count = 0;

  for (let i = 0; i < values.length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`Expected a dense array without a hole at index ${i}`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`Expected a safe integer at index ${i}`);
    }

    if (value < 0 && value % 2 !== 0) {
      count += 1;
    }
  }

  return count;
};

