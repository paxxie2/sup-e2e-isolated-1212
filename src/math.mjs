export const add = (a, b) => a + b;

export const countNonPositiveEvenIntegers = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('Expected an array of safe integers');
  }

  let count = 0;
  const { length } = values;

  for (let i = 0; i < length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`Expected dense array without hole at index ${i}`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`Expected safe integer at index ${i}`);
    }

    if (value <= 0 && value % 2 === 0) {
      count += 1;
    }
  }

  return count;
};

