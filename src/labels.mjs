export const splitLabels = (text, unique = false) => {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }
  if (typeof unique !== 'boolean') {
    throw new TypeError('unique must be a boolean');
  }

  const labels = text
    .split(',')
    .map((label) => label.trim())
    .filter((label) => label.length > 0);

  return unique ? [...new Set(labels)] : labels;
};
