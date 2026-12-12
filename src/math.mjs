export const add = (a, b) => a + b;

export const sumMultiplesOfThree = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('Expected values to be an array of safe integers');
  }

  for (let i = 0; i < values.length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`Expected a dense array; found hole at index ${i}`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`Expected a safe integer at index ${i}`);
    }
  }

  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    const value = values[i];
    if (value % 3 === 0) {
      sum += value;
    }
  }

  return sum;
};

