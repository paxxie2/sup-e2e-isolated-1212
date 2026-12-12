export const add = (a, b) => a + b;

export const sumMultiplesOfFive = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array');
  }

  const length = values.length;
  const validated = Object.create(null);

  for (let i = 0; i < length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`values[${i}] must not be a hole`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`values[${i}] must be a safe integer`);
    }

    validated[i] = value;
  }

  let sum = 0;
  for (let i = 0; i < length; i += 1) {
    const value = validated[i];
    if (value % 5 === 0) {
      sum += value;
    }
  }

  return sum;
};
