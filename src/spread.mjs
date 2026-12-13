export function spread(values) {
  if (values.length === 0) {
    return null;
  }

  let min = values[0];
  let max = values[0];

  for (let i = 1; i < values.length; i += 1) {
    const value = values[i];
    if (value < min) {
      min = value;
    }
    if (value > max) {
      max = value;
    }
  }

  return max - min;
}
