export const add = (a, b) => a + b;

export const clamp = (value, min, max) => {
  if (
    !Number.isFinite(value) ||
    !Number.isFinite(min) ||
    !Number.isFinite(max)
  ) {
    throw new TypeError('clamp arguments must be finite numbers');
  }

  if (min > max) {
    throw new RangeError('min must be <= max');
  }

  if (value < min) {
    return min;
  }

  if (value > max) {
    return max;
  }

  return value;
};
