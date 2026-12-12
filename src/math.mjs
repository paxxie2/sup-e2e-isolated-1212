export const add = (a, b) => a + b;

export function countPositiveEvenIntegers(values) {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array');
  }

  let count = 0;
  const { length } = values;

  for (let index = 0; index < length; index += 1) {
    if (!Object.hasOwn(values, index)) {
      throw new TypeError(`values[${index}] must be an own element`);
    }

    const value = values[index];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`values[${index}] must be a safe integer`);
    }

    if (value > 0 && value % 2 === 0) {
      count += 1;
    }
  }

  return count;
}

