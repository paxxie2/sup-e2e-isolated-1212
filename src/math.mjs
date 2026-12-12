export const add = (a, b) => a + b;

const readSafeIntegerArray = (values) => {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be an array of safe integers');
  }

  const { length } = values;
  const cached = new Array(length);

  for (let i = 0; i < length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError(`values must be a dense array (missing index ${i})`);
    }

    const value = values[i];
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new TypeError(`Element at index ${i} must be a safe integer`);
    }

    cached[i] = value;
  }

  return cached;
};

export const sumMultiplesOfSeven = (values) => {
  const cached = readSafeIntegerArray(values);

  let sum = 0;
  for (let i = 0; i < cached.length; i += 1) {
    const value = cached[i];
    if (value % 7 === 0) {
      sum += value;
    }
  }

  return sum;
};

export const countMultiplesOfSeven = (values) => {
  const cached = readSafeIntegerArray(values);

  let count = 0;
  for (let i = 0; i < cached.length; i += 1) {
    if (cached[i] % 7 === 0) {
      count += 1;
    }
  }

  return count;
};

export const sumNonMultiplesOfSeven = (values) => {
  const cached = readSafeIntegerArray(values);

  let sum = 0;
  for (let i = 0; i < cached.length; i += 1) {
    const value = cached[i];
    if (value % 7 !== 0) {
      sum += value;
    }
  }

  return sum;
};
