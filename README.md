# Small math examples

This public sandbox exercises issue, pull request and CI workflows.
Run the dependency-free example tests with `npm test` using Node.js 22 or later.

## Inventory Import

```js
import { importInventory } from "./src/inventory.mjs";

const input = ["a,A,4", "b,A,-1", "a,A,4"].join("\n");
const result = importInventory(input);
// { totals: { A: 3 }, errors: [] }
```

