export const add = (a, b) => a + b;

const assertDenseSafeIntegerArray = (values) => {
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
};

export const sumMultiplesOfThree = (values) => {
  assertDenseSafeIntegerArray(values);

  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    const value = values[i];
    if (value % 3 === 0) {
      sum += value;
    }
  }

  return sum;
};

export const countMultiplesOfThree = (values) => {
  assertDenseSafeIntegerArray(values);

  let count = 0;
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] % 3 === 0) {
      count += 1;
    }
  }

  return count;
};

export const sumNonMultiplesOfThree = (values) => {
  assertDenseSafeIntegerArray(values);

  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    const value = values[i];
    if (value % 3 !== 0) {
      sum += value;
    }
  }

  return sum;
};

export const countNonMultiplesOfThree = (values) => {
  assertDenseSafeIntegerArray(values);

  let count = 0;
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] % 3 !== 0) {
      count += 1;
    }
  }

  return count;
};

