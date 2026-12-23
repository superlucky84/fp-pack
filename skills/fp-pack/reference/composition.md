# Core Composition

## Which Pipe to Use

Look at all the steps and take the first row that matches:

| Your steps | Pipe |
|---|---|
| At least one is async | `pipeAsyncSideEffect` |
| All are sync, at least one can fail | `pipeSideEffect` |
| All are sync, none can fail | `pipe` |

1. A step fails by returning `SideEffect.of(() => failure)`. The pipe stops at that step. Write the failure code `as const` so its type stays exact.
2. No pipe catches exceptions. Catch the ones you expect inside the step and return a `SideEffect`.
3. Handle the result once, outside the pipeline. `matchSideEffect` handles success and failure separately; `runPipeResult` returns the value or the failure.
4. Give untyped data a type where it enters: `async (res): Promise<User> => res.json()`. An `any` step turns the checks off, and the two SideEffect pipes then add `SideEffect<unknown>` to the result.
5. Choose the pipe of a nested pipeline by the same table. A plain `pipe` is fine as a step of the other two. The failures of a nested pipeline stop the outer one too, and its result type lists them.

<!-- inference-usability: golden-path -->
```ts
import { pipeAsyncSideEffect, matchSideEffect, SideEffect } from 'fp-pack';

type Order = { item: string; qty: number };

const stock = new Map([['book', 3]]);
const loadStock = async (item: string) => stock.get(item) ?? 0;

// Sync step that can fail
const validate = (order: Order) =>
  order.qty > 0 ? order : SideEffect.of(() => 'INVALID_QTY' as const);

// Async step that can fail
const reserve = async (order: Order) =>
  (await loadStock(order.item)) >= order.qty
    ? order
    : SideEffect.of(() => 'OUT_OF_STOCK' as const);

// Every step receives a plain value: no Promise, no SideEffect
const placeOrder = pipeAsyncSideEffect(
  validate,
  reserve,
  (order) => `${order.qty} x ${order.item}`
);

// Boundary: handle both outcomes once
const message = matchSideEffect(await placeOrder({ item: 'book', qty: 5 }), {
  value: (summary) => `Ordered ${summary}`,
  effect: (failure) => `Rejected: ${failure.effect()}` // 'INVALID_QTY' | 'OUT_OF_STOCK'
}); // 'Rejected: OUT_OF_STOCK'
```

When no step returns a `SideEffect`, the result is the plain value (`Promise<T>` for the async pipe), so there is no failure to handle.

`pipeAsync` does not stop at a `SideEffect`: the next step receives it as a value. Choose it only when you want that. Leave existing uses alone unless asked.

### Saved pipelines as steps

Split a long workflow into saved pipelines and use them as steps. Do not annotate the result or unwrap a failure in between: the types are inferred.

<!-- inference-usability: saved pipelines as steps -->
```ts
import { pipeSideEffect, pipeAsyncSideEffect, SideEffect } from 'fp-pack';

type Order = { item: string; qty: number };

const checkOrder = pipeSideEffect(
  (order: Order) => (order.item ? order : SideEffect.of(() => 'NO_ITEM' as const)),
  (order) => (order.qty > 0 ? order : SideEffect.of(() => 'INVALID_QTY' as const))
);

const placeOrder = pipeAsyncSideEffect(
  checkOrder,
  async (order) => (order.qty < 100 ? order : SideEffect.of(() => 'OUT_OF_STOCK' as const)),
  (order) => `${order.qty} x ${order.item}`
);

type Placed = Awaited<ReturnType<typeof placeOrder>>;
// string | SideEffect<'NO_ITEM' | 'INVALID_QTY' | 'OUT_OF_STOCK'>
```

## `pipe` (all sync, none can fail)

```ts
import { pipe, filter, map, take } from 'fp-pack';

const result = pipe(
  users,
  filter((u: User) => u.active),
  map((u) => u.name),
  take(10)
);
```

## `pipeSideEffect` (all sync, one can fail)

```ts
import { pipeSideEffect, SideEffect } from 'fp-pack';

const parsePort = pipeSideEffect(
  (text: string) => Number(text),
  (port) => (Number.isInteger(port) ? port : SideEffect.of(() => 'NOT_A_NUMBER' as const)),
  (port) => (port > 0 && port < 65536 ? port : SideEffect.of(() => 'OUT_OF_RANGE' as const))
); // (text: string) => number | SideEffect<'NOT_A_NUMBER' | 'OUT_OF_RANGE'>
```

## `pipeAsyncSideEffect` (any async step)

```ts
import { pipeAsyncSideEffect } from 'fp-pack';

// No step returns a SideEffect, so this is Promise<string>
const name = await pipeAsyncSideEffect(
  userId,
  async (id: string) => fetch(`/api/users/${id}`),
  async (res): Promise<{ user: User }> => res.json(),
  (data) => data.user.name
);
```
