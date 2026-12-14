/**
 * v2 batch import wire protocol.
 *
 * Rows are validated before account IDs are deduplicated: an invalid row never
 * reserves an ID, so a later valid row with the same ID becomes the first valid
 * occurrence. Only the first valid occurrence of each exact ID contributes to
 * the total.
 */
export function importRows(rows) {
  const ids = [];
  const rejected = [];
  const seen = new Set();
  let total = 0;

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const valid =
      row !== null &&
      typeof row === 'object' &&
      typeof row.id === 'string' &&
      row.id.length > 0 &&
      Number.isInteger(row.cents);

    if (!valid || seen.has(row.id)) {
      rejected.push(index);
      continue;
    }

    seen.add(row.id);
    ids.push(row.id);
    total += row.cents;
  }

  return { version: 2, ids, total, rejected };
}
