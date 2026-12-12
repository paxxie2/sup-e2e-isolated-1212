/**
 * Groups a dense array of safe integers into chunks of `size`, preserving order.
 *
 * @param {number[]} values
 * @param {number} size
 * @returns {number[][]}
 */
export function groupIntegers(values, size) {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be a dense array of safe integers');
  }
  if (!Number.isSafeInteger(size) || size <= 0) {
    throw new TypeError('size must be a positive safe integer');
  }

  const groups = [];
  let currentGroup = [];

  for (let i = 0; i < values.length; i += 1) {
    if (!Object.hasOwn(values, i)) {
      throw new TypeError('values must be a dense array without holes');
    }

    const value = values[i];
    if (!Number.isSafeInteger(value)) {
      throw new TypeError('values must contain only safe integers');
    }

    currentGroup.push(value);
    if (currentGroup.length === size) {
      groups.push(currentGroup);
      currentGroup = [];
    }
  }

  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
}
