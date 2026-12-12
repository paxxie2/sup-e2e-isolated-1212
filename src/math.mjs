export const add = (a, b) => a + b;

export const sumEvenIntegers = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be a dense array of safe integers');
  }

  for (let i = 0; i < values.length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`values must not be sparse (missing index ${i})`);
    }
    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`values[${i}] must be a safe integer`);
    }
  }

  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    const value = values[i];
    if (value % 2 === 0) {
      sum += value;
    }
  }

  return sum;
};
