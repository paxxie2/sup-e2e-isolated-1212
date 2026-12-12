export const splitLabels = (text) => {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }

  return text
    .split(',')
    .map((label) => label.trim())
    .filter((label) => label.length > 0);
};
