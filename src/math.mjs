export const add = (a, b) => a + b;

export const sumPositiveIntegers = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array');
  }

  const { length } = values;
  const positives = [];

  for (let i = 0; i < length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`values[${i}] must not be a hole`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`values[${i}] must be a safe integer`);
    }

    if (value > 0) {
      positives.push(value);
    }
  }

  let sum = 0;
  for (let i = 0; i < positives.length; i += 1) {
    sum += positives[i];
  }

  return sum;
};
