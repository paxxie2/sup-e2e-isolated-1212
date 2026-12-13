export const add = (a, b) => a + b;

export const countPositiveMultiplesOfFortySeven = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('Expected an array of safe integers');
  }

  let count = 0;

  for (let index = 0; index < values.length; index += 1) {
    if (!Object.hasOwn(values, index)) {
      throw new TypeError(`Expected a dense array without a hole at index ${index}`);
    }

    const value = values[index];

    if (!Number.isSafeInteger(value)) {
      throw new TypeError(`Expected a safe integer at index ${index}`);
    }

    if (value > 0 && value % 47 === 0) {
      count += 1;
    }
  }

  return count;
};
