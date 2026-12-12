export const add = (a, b) => a + b;

export const sumEvenIntegers = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array of safe integers');
  }

  const { length } = values;

  for (let i = 0; i < length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`values[${i}] must not be a sparse array hole`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`values[${i}] must be a safe integer`);
    }
  }

  let sum = 0;
  for (let i = 0; i < length; i += 1) {
    const value = values[i];
    if (value % 2 === 0) {
      sum += value;
    }
  }

  return sum;
};

