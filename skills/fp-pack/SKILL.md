---
name: fp-pack
description: Use when working in projects that use fp-pack; follow pipe, SideEffect, and curry guidelines.
metadata:
  short-description: fp-pack workflow
  version: {{version}}
---

# fp-pack AI Agent Skills

Document Version: {{version}}

Additional materials (optional):
- constraints/ (rules, mistakes, troubleshooting)
- reference/ (composition, currying, TypeScript inference)
- examples/ (quick examples)

## ⚠️ Activation Condition (Read First)

These guidelines apply **only when `fp-pack` is installed** in the current project.

Before following this document:
- Check `package.json` for `fp-pack` in dependencies/devDependencies
- Check `node_modules/fp-pack` exists
- Check existing code imports from `fp-pack` or `fp-pack/stream`

If `fp-pack` is **not** installed, use the project's existing conventions. Do **not** suggest adding fp-pack unless the user asks.

---

## Golden Path: Which Pipe to Use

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

---

## Core Rules (Keep In Memory)

- Use a pipe for 2+ steps; for a single step, call the function directly.
- Which pipe: any async step → `pipeAsyncSideEffect`; all sync and one can fail → `pipeSideEffect`; all sync and none can fail → `pipe`. Do not choose `pipeAsync` for new code.
- Every pipe checks each step; do not use the deprecated `*Strict` variants (`pipeStrict`, `pipeAsyncStrict`, `pipeSideEffectStrict`, `pipeAsyncSideEffectStrict`).
- Prefer value-first: `pipe(value, ...)` / `pipeAsyncSideEffect(value, ...)` runs immediately and improves inference (the input anchors types). Use functions-first only when you need a reusable pipeline.
- Let pipe infer intermediate parameters; do not add assertions to silence a broken chain. Contextual inference covers 32 steps after the first argument. Compose smaller pipelines beyond that limit; longer already typed chains remain checked.
- `pipeWithDeps` infers intermediate values and intersects dependency contracts. Default and deprecated variants have identical checks. Annotate the dependency contract where needed, not every value parameter.
- If the first arg is a function, it's treated as composition; wrap function values with `from()`.
- Keep pipeline functions **unary**; prefer data-last, curried helpers.
- Use `curryN(arity, fn)` for explicit default/optional/rest execution timing. Pick a valid literal count 0–32; function argument/result types infer automatically. Bind explicit receivers first.
- Async stream predicates, flatMap callbacks and accumulators require an async/promised source; use `toAsync` for ordinary iterables. An async pipe does not change the source's iterator protocol.
- Anchored transforms, literal paths, defaults and readonly arrays infer directly. Do not add output-only path/flatten generics or corrective casts.
- `map`/`filter` are for arrays/iterables, not single values.
- Use `from()` only for constants or 0-arg pipelines (including function values you need to pass as data). Otherwise pass data as the first argument.
- Fail by returning `SideEffect.of(() => failure)` from the step, not by throwing. Pipes do not catch exceptions.
- Never call `runPipeResult`/`matchSideEffect` inside pipelines; call at boundaries.
- For an async pipeline: `await runPipeResult(pipeline(input))`. Await the pipeline before `isSideEffect`/`matchSideEffect`.
- Prefer `isSideEffect` for precise narrowing; `runPipeResult` for unwrapping (pipe results are precise; use generics only for values you widened yourself).
- `SideEffect` is an instance type: use `SideEffect<E>` (not `typeof SideEffect`).
- If TS inference stalls in data-last generics, use `pipeHint` or a tiny wrapper.
- Use `fp-pack/stream` for large/lazy iterables; array/object utils for small/eager data.
- Keep DOM/imperative work at the edge; use fp-pack for data transforms.
- Avoid mutation; return new objects/arrays.
- When unsure, check `dist/index.d.ts` or `dist/stream/index.d.ts`.

Note: For trivial one-liners, using native JS directly is fine.
Reach for fp-pack when composition adds clarity or reuse.
Keep pipelines short and readable.

---

## Common Mistakes & Fixes (Top Issues)

### Don't wrap data in zero-arg functions

```ts
// ❌ BAD
pipe(() => [1, 2, 3], filter((n: number) => n % 2 === 0));

// ✅ GOOD (value-first)
pipe([1, 2, 3], filter((n: number) => n % 2 === 0));

// ✅ GOOD (no-input pipeline)
pipe(from([1, 2, 3]), filter((n: number) => n % 2 === 0))();
```

### `ifElse`/`cond` need total branches

```ts
const status = ifElse((n: number) => n > 0, from('ok'), from('fail'));

const label = cond<number, string>([
  [(n) => n > 0, () => 'positive'],
  [() => true, () => 'non-positive'] // default keeps it total
]);
```

### `map` is for arrays/iterables (not single values)

```ts
const save = pipe(
  (s: AppState) => JSON.stringify({ todos: s.todos, nextId: s.nextId }),
  tap((json) => localStorage.setItem(STORAGE_KEY, json))
);
save(state);
```

### SideEffect pipelines + `runPipeResult` belong at the boundary

```ts
const pipeline = pipeSideEffect(findUser, (user) => user.email);
const result = runPipeResult(pipeline(input)); // outside the pipeline
```

DOM APIs are imperative by nature—keep them outside or at the boundary (use `tap` for final effects).

---

## Troubleshooting Type Errors (Fast Checks)

Read a pipe error in this order:

1. The error starts at the step that does not fit. The steps before it are fine.
2. If the message contains `PipeError<"...">`, do what the quoted text says:
   - `Step N receives a Promise. Use pipeAsyncSideEffect`: change the pipe.
   - `Step 1 receives a Promise. Await the input before the pipe`: pass `await value`, not a Promise. If it adds `and use pipeAsyncSideEffect`, change the pipe too.
   - `Step N receives a SideEffect. Use pipeSideEffect` (or `pipeAsyncSideEffect`): change the pipe.
   - `Step N needs more than one argument. Wrap it: (value) => step(value, ...)`. In `pipeWithDeps`: `more than two arguments`, `(value, deps) => step(value, deps, ...)`.
   - `Await the pipeline before isSideEffect` (or `matchSideEffect`): pass `await pipeline(input)`.
3. A lambda without a parameter type hides the `Step N ...` texts. The compiler then only says, for example, `Property 'id' does not exist on type 'User | SideEffect<...>'`. First look where that is:
   - In a step, and the type has a `SideEffect<...>`: change the pipe to `pipeSideEffect`, or to `pipeAsyncSideEffect` if a step is async.
   - In a step, and the type is a `Promise<...>`: change the pipe to `pipeAsyncSideEffect`. No pipe awaits its input: for a Promise there, pass `await value`.
   - After the pipe, on its result: do not change the pipe. Await an async pipeline, then handle the result with `matchSideEffect`.
4. Otherwise compare the two types in the message: the step's input and the value it receives.
   Fix that step or convert the value in a step before it. Do not cast with `as`.

A step or value typed `any` turns the checks off for the step after it.

Then check:

- Is every step unary? (Pipelines expect one input each.)
- Are you using array/iterable helpers (`map`, `filter`, `reduce`) on non-arrays?
- Did you forget a default case in `cond` (`[() => true, () => ...]`)?
- Are you returning `SideEffect` from a `pipe` pipeline? (Use `pipeSideEffect`, or `pipeAsyncSideEffect` if a step is async.)
- Are you calling `runPipeResult` inside a pipeline? (Move it to the boundary.)
- Is a step async in `pipe` or `pipeSideEffect`? (Use `pipeAsyncSideEffect`.)
- Did a data-last generic fail to infer? (Use `pipeHint` or a tiny wrapper.)
- Are you using `from()` for constants only, not normal input?
- Is a DOM/imperative step inside the pipeline? (Move it to the edge or use `tap`.)
- Check `dist/index.d.ts` / `dist/stream/index.d.ts` for the expected signature.

If the error persists, reduce the pipeline to the smallest failing step and add types there first.

---

## Quick Examples (3)

### Example 1: User Data Processing Pipeline

```ts
import { pipe, filter, map, take, sortBy } from 'fp-pack';

const result = pipe(
  users,
  filter((user: User) => user.active),
  sortBy((user) => -user.activityScore),
  map((user) => user.name),
  take(10)
);
```

### Example 2: API Request That Can Fail

<!-- inference-usability: golden-path-request -->
```ts
import { pipeAsyncSideEffect, SideEffect, runPipeResult } from 'fp-pack';

type User = { id: string; name: string };

const result = await runPipeResult(
  pipeAsyncSideEffect(
    'user-123',
    async (userId) => {
      const res = await fetch(`/api/users/${userId}`);
      return res.ok
        ? res
        : SideEffect.of(() => ({ code: 'HTTP_ERROR' as const, status: res.status }));
    },
    async (res): Promise<User> => res.json()
  )
); // User | { code: 'HTTP_ERROR'; status: number }
```

### Example 3: Value-first pipeline

```ts
import { pipe, filter, map } from 'fp-pack';

const result = pipe(
  [1, 2, 3, 4, 5],
  filter((n: number) => n % 2 === 0),
  map((n) => n * 2)
);
```

---

## Core Composition

### `pipe` (all sync, none can fail)

```ts
import { pipe, filter, map, take } from 'fp-pack';

const result = pipe(
  users,
  filter((u: User) => u.active),
  map((u) => u.name),
  take(10)
);
```

### `pipeSideEffect` (all sync, one can fail)

```ts
import { pipeSideEffect, SideEffect } from 'fp-pack';

const parsePort = pipeSideEffect(
  (text: string) => Number(text),
  (port) => (Number.isInteger(port) ? port : SideEffect.of(() => 'NOT_A_NUMBER' as const)),
  (port) => (port > 0 && port < 65536 ? port : SideEffect.of(() => 'OUT_OF_RANGE' as const))
); // (text: string) => number | SideEffect<'NOT_A_NUMBER' | 'OUT_OF_RANGE'>
```

### `pipeAsyncSideEffect` (any async step)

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

---

## Currying & Data-Last

Most multi-arg helpers are **data-last** and **curried**. Pair them with value-first `pipe(value, ...)` to anchor types:
- Good: `map(fn)`, `filter(pred)`, `replace(from, to)`, `assoc('k', v)`, `path(['a','b'])`
- Single-arg helpers are already unary—just use them directly

---

## TypeScript: Data-last Generic Inference

Some data-last helpers return a **generic function** whose type is only determined by the final data argument. Prefer value-first `pipe(value, ...)` so the input anchors generics; use hints when needed.

### Quick fix (pipeHint or wrapper)

```ts
import { pipe, pipeHint, zip, some } from 'fp-pack';

// Prefer value-first to anchor generics
const values: number[] = [1, 2, 3];
const withValueFirst = pipe(
  values,
  zip([1, 2, 3]),
  some(([a, b]) => a > b)
);

const withPipeHint = pipe(
  pipeHint<number[], Array<[number, number]>>(zip([1, 2, 3])),
  some(([a, b]) => a > b)
);
```

If you prefer, a tiny wrapper like `(values) => zip([1, 2, 3], values)` works too.

**Utilities that may need a hint in data-last pipelines:**
- Array: `chunk`, `drop`, `take`, `zip`
- Object: `assoc`, `assocPath`, `dissocPath`, `evolve`, `mapValues`, `merge`, `mergeDeep`, `omit`, `path`, `pick`, `prop`
- Async: `timeout`
- Stream: `chunk`, `drop`, `take`, `zip`

---

## SideEffect Pattern

A step that can fail returns a `SideEffect`. The pipe stops there, and the result type is the union of the success value and every failure:
- validation that should stop early
- failures the caller has to handle, such as missing data or a declined payment
- expected exceptions, caught inside the step that raises them

`pipeSideEffect` is for sync steps and `pipeAsyncSideEffect` for pipelines with an async step. `pipeSideEffectStrict` / `pipeAsyncSideEffectStrict` are deprecated aliases — do not use them.

### Key functions
- `SideEffect.of(effectFn, label?)`
- `matchSideEffect(result, { value, effect })` (handle both outcomes; **outside** pipelines)
- `isSideEffect(value)` (type guard)
- `runPipeResult(result)` (execute effect or return value; **outside** pipelines)

### Example

```ts
import { pipeSideEffect, SideEffect, isSideEffect, runPipeResult } from 'fp-pack';

const validate = (n: number) => (n > 0 ? n : SideEffect.of(() => 'NEG' as const));
const result = pipeSideEffect(
  -1,
  validate,
  (n) => n + 1
); // number | SideEffect<'NEG'>

if (isSideEffect(result)) {
  const err = runPipeResult(result); // 'NEG'
} else {
  // result is number
}
```

### Type Safety Notes

- `pipeSideEffect`/`pipeAsyncSideEffect` preserve precise effect unions.
- `runPipeResult` returns `T | E` for a pipe result and `E` after narrowing to `SideEffect<E>`; it becomes `any` only if you widen the input yourself to `SideEffect<any>`/`any`.
- Prefer `isSideEffect` for precise branch narrowing.

---

## Stream Functions (`fp-pack/stream`)

Use stream utilities when:
- data is large or unbounded
- you want lazy evaluation
- you want to support `Iterable` and `AsyncIterable`

If any input is async, the output is async. Use `toAsync` to normalize inputs when needed.

```ts
import { pipe } from 'fp-pack';
import { range, filter, map, take, toArray } from 'fp-pack/stream';

const result = pipe(
  range(Infinity),
  filter((n: number) => n % 2 === 0),
  map((n) => n * n),
  take(100),
  toArray
);
```

---

## Available Functions (Quick Index)

### Composition
- `pipe`, `pipeSideEffect`, `pipeAsyncSideEffect`
- Manual tuning (async, no early exit): `pipeAsync`
- Deprecated aliases (do not use): `pipeStrict`, `pipeAsyncStrict`, `pipeSideEffectStrict`, `pipeAsyncSideEffectStrict`
- Utilities: `from`, `tap`, `tap0`, `once`, `memoize`, `identity`, `constant`, `curry`, `compose`
- SideEffect helpers: `SideEffect`, `isSideEffect`, `matchSideEffect`, `runPipeResult`

### Array
- Transforms: `map`, `filter`, `flatMap`, `reduce`, `scan`
- Queries: `find`, `some`, `every`
- Slicing: `take`, `drop`, `chunk`
- Ordering: `sort`, `sortBy`, `groupBy`, `uniqBy`
- Combining: `zip`, `concat`, `append`, `flatten`

### Object
- Access: `prop`, `path`, `propOr`, `pathOr`
- Pick/drop: `pick`, `omit`
- Updates: `assoc`, `assocPath`, `dissocPath`
- Merge: `merge`, `mergeDeep`
- Transforms: `mapValues`, `evolve`

### Control Flow
- `ifElse`, `when`, `unless`, `cond`, `guard`, `tryCatch`

### Async
- `retry`, `timeout`, `delay`
- `debounce*`, `throttle`

### Stream (Lazy Iterables)
- Building: `range`
- Transforms: `map`, `filter`, `flatMap`, `flatten`
- Slicing: `take`, `drop`, `chunk`
- Queries: `find`, `some`, `every`, `reduce`
- Combining: `zip`, `concat`
- Utilities: `toArray`, `toAsync`

### Others
- Math: `add`, `sub`, `mul`, `div`, `clamp`
- String: `split`, `join`, `replace`, `trim`
- Equality: `equals`, `isNil`
- Debug: `assert`, `invariant`

---

## Micro-Patterns (Optional)

### Boundary handling

```ts
const pipeline = pipeAsyncSideEffect(validate, save);

export const handler = async (data: Input) =>
  matchSideEffect(await pipeline(data), {
    value: (saved) => ({ status: 200, body: saved }),
    effect: (failure) => ({ status: 400, body: { error: failure.effect() } })
  });
```

### Value-first execution

```ts
const result = pipe(
  [1, 2, 3, 4, 5],
  filter((n: number) => n % 2 === 0),
  map((n) => n * 10)
); // [20, 40]
```

### from() for constants / 0-arg pipelines

```ts
const result = pipe(
  from([1, 2, 3, 4, 5]),
  filter((n: number) => n % 2 === 0),
  map((n) => n * 10)
)(); // [20, 40]
```

### Stream to array

```ts
const toIds = pipe(
  filter((u: User) => u.active),
  map((u) => u.id),
  toArray
);
```

### Object updates

```ts
const updateAccount = pipe(
  assocPath(['profile', 'role'], 'member'),
  merge({ updatedAt: Date.now() })
);
```

---

## Decision Guide

- Which pipe? → the table in "Golden Path"
- Only one step? → call the function directly (no `pipe`)
- Handling the result at the boundary? → `matchSideEffect` for both outcomes, `runPipeResult` to unwrap, `isSideEffect` for an early `return`
- Large/unbounded/iterable data? → `fp-pack/stream`

---

## Import Paths

- Main: `import { pipe, map, filter } from 'fp-pack'`
- SideEffect: `import { pipeAsyncSideEffect, pipeSideEffect, SideEffect, matchSideEffect, runPipeResult } from 'fp-pack'`
- Async helpers: `import { retry, timeout } from 'fp-pack'`
- Stream: `import { map, filter, toArray } from 'fp-pack/stream'`

---

## Quick Signature Lookup (When Unsure)

If TypeScript inference is stuck or you need to verify a function signature:

**In fp-pack project:**
- Main types: `dist/index.d.ts`
- Stream types: `dist/stream/index.d.ts`

**In consumer project:**
- Main types: `node_modules/fp-pack/dist/index.d.ts`
- Stream types: `node_modules/fp-pack/dist/stream/index.d.ts`

---

## Summary

Choose the pipe from the steps: any async step → `pipeAsyncSideEffect`, all sync and one can fail → `pipeSideEffect`, otherwise `pipe`. Fail by returning `SideEffect.of(...)` and handle the result once at the boundary with `matchSideEffect` or `runPipeResult`. Pass the value first for inference, use functions-first only for reusable pipelines, keep helpers data-last and unary, and switch to `stream/*` when laziness matters.
