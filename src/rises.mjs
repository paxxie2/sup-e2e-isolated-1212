export function countRises(values) {
  let count = 0;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] > values[i - 1]) {
      count += 1;
    }
  }
  return count;
}
