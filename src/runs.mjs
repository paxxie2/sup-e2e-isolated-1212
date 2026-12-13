export function countRuns(values) {
  if (values.length === 0) {
    return 0;
  }

  let runs = 1;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] !== values[i - 1]) {
      runs += 1;
    }
  }

  return runs;
}
