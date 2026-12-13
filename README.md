# Small math examples

This public sandbox exercises issue, pull request and CI workflows.
Run the dependency-free example tests with `npm test` using Node.js 22 or later.

## importInventory

`importInventory(csv)` parses `eventId,sku,delta` lines and returns `{ totals, errors }`:

- Blank lines are skipped.
- `eventId` and `sku` must be non-empty ASCII alphanumeric strings (`[A-Za-z0-9]+`).
- `delta` must be a signed safe integer (`Number.isSafeInteger`).
- Deduplication keeps the first valid event for each `eventId`: identical repeats are ignored, while conflicting repeats and invalid lines are rejected with their 1-based line numbers recorded in `errors`.
- Each value in `totals` is returned as a `number` when within `[Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]`, or as a `bigint` when the aggregated SKU total exceeds that safe integer range.

```js
import { importInventory } from './src/inventory.mjs';

const csv = [
  'a,A,4',
  '',
  'b,A,-1',
  'a,A,4', // identical duplicate eventId ignored
].join('\n');

const result = importInventory(csv);
console.log(result);
// { totals: { A: 3 }, errors: [] }
```
