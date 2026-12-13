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

export function longestRun(values) {
  if (values.length === 0) {
    return 0;
  }

  let longest = 1;
  let current = 1;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] === values[i - 1]) {
      current += 1;
      if (current > longest) {
        longest = current;
      }
    } else {
      current = 1;
    }
  }
  return longest;
}

export function runLengths(values) {
  if (values.length === 0) {
    return [];
  }

  const lengths = [];
  let current = 1;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] === values[i - 1]) {
      current += 1;
    } else {
      lengths.push(current);
      current = 1;
    }
  }
  lengths.push(current);
  return lengths;
}

export function runValues(values) {
  if (values.length === 0) {
    return [];
  }

  const collapsed = [values[0]];
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] !== values[i - 1]) {
      collapsed.push(values[i]);
    }
  }
  return collapsed;
}
