const MAX_ARRAY_LENGTH = 2 ** 32 - 1;

/**
 * Groups a dense array of safe integers into chunks of `size`, preserving order.
 * When `pad` is `true`, only a short trailing group is padded with `0` to `size`.
 *
 * @param {number[]} values
 * @param {number} size
 * @param {boolean} [pad=false]
 * @returns {number[][]}
 */
export function groupIntegers(values, size, pad = false) {
  if (!Array.isArray(values)) {
    throw new TypeError('values must be a dense array of safe integers');
  }
  if (!Number.isSafeInteger(size) || size <= 0) {
    throw new TypeError('size must be a positive safe integer');
  }
  if (typeof pad !== 'boolean') {
    throw new TypeError('pad must be a boolean');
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
    if (pad) {
      if (size > MAX_ARRAY_LENGTH) {
        throw new TypeError(
          'size must not exceed maximum array length when padding',
        );
      }
      while (currentGroup.length < size) {
        currentGroup.push(0);
      }
    }
    groups.push(currentGroup);
  }

  return groups;
}
