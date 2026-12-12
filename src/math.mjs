export const add = (a, b) => a + b;

function countSafeIntegerMultiplesOfSeven(values, matchesSign) {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array of safe integers');
  }

  const { length } = values;
  let count = 0;

  for (let index = 0; index < length; index += 1) {
    if (!Object.hasOwn(values, index)) {
      throw new TypeError(`values must be a dense array (missing index ${index})`);
    }

    const value = values[index];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`values[${index}] must be a safe integer`);
    }

    if (matchesSign(value) && value % 7 === 0) {
      count += 1;
    }
  }

  return count;
}

export function countPositiveMultiplesOfSeven(values) {
  return countSafeIntegerMultiplesOfSeven(values, (value) => value > 0);
}

export function countNegativeMultiplesOfSeven(values) {
  return countSafeIntegerMultiplesOfSeven(values, (value) => value < 0);
}
