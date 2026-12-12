export const add = (a, b) => a + b;

export const sumMultiplesOfEleven = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('Expected an array of safe integers');
  }

  const { length } = values;
  const cached = new Array(length);

  for (let i = 0; i < length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`Expected a dense array; missing own index ${i}`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`Expected a safe integer at index ${i}`);
    }

    cached[i] = value;
  }

  let sum = 0;
  for (let i = 0; i < length; i += 1) {
    const value = cached[i];
    if (value % 11 === 0) {
      sum += value;
    }
  }

  return sum;
};
