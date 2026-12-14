// v2 batch import wire protocol.
//
// A row is valid when it is a non-null object whose `id` is a nonempty string
// and whose `cents` is an integer (negative integers are valid refunds).
// Only the first valid occurrence of each exact id contributes to `ids` and
// `total`; every other row (invalid, or a later duplicate) is rejected by its
// zero-based index. Invalid rows never reserve an id.
export function importRows(rows) {
  const ids = [];
  const accepted = new Set();
  const rejected = [];
  let total = 0;

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];

    const isValid =
      row !== null &&
      typeof row === 'object' &&
      typeof row.id === 'string' &&
      row.id.length > 0 &&
      Number.isInteger(row.cents);

    if (!isValid || accepted.has(row.id)) {
      rejected.push(index);
      continue;
    }

    accepted.add(row.id);
    ids.push(row.id);
    total += row.cents;
  }

  return { version: 2, ids, total, rejected };
}
