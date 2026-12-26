<div align="center">
  <img src="https://superlucky84.github.io/fp-pack/fp.png" alt="fp-pack" width="200" />

  # fp-pack

  **Typed error pipelines for TypeScript, written as plain functions.**
</div>

A step returns its value, or `SideEffect.of(...)` when it fails. The pipe stops at the first
failure, and the result type lists every failure that can happen. A value that succeeds is
never wrapped.

<!-- order-workflow: fp-pack -->
```typescript
import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { STATUS, chargeCard, getStock, sendEmail } from './services.ts';
import type { Order, Reply } from './services.ts';

const validate = (order: Order) =>
  order.qty > 0 ? order : SideEffect.of(() => 'INVALID_QTY' as const);

const checkStock = async (order: Order) =>
  (await getStock(order.item)) >= order.qty
    ? order
    : SideEffect.of(() => 'OUT_OF_STOCK' as const);

const charge = async (order: Order) => {
  const payment = await chargeCard(order.card, order.qty);
  return payment.ok
    ? { ...order, receipt: payment.receipt }
    : SideEffect.of(() => 'CARD_DECLINED' as const);
};

const notify = async (paid: Order & { receipt: string }) => {
  await sendEmail(paid.email, paid.receipt);
  return paid.receipt;
};

export const placeOrder = pipeAsyncSideEffect(
  validate,
  checkStock,
  charge,
  notify
);
// (order: Order) => Promise<
//   string | SideEffect<'INVALID_QTY' | 'OUT_OF_STOCK' | 'CARD_DECLINED'>
// >

export const handle = async (order: Order): Promise<Reply> =>
  matchSideEffect(await placeOrder(order), {
    value: (receipt) => ({ status: 200, body: receipt }),
    effect: (failure) => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    },
  });
```

`getStock`, `chargeCard` and `sendEmail` are ordinary async functions
([services.ts](examples/order-workflow/src/services.ts)). When a step starts to fail in a new
way, `handle` stops compiling until `STATUS` has an entry for that failure.

<div align="center">

### 📚 [**Full Documentation**](https://superlucky84.github.io/fp-pack/) · 🧪 [**Playground**](https://superlucky84.github.io/fp-pack/#/playground)

</div>

---

## The Same Workflow, Four Ways

Validate the order, check the stock, charge the card, send the receipt. All four versions are
in [examples/order-workflow](examples/order-workflow) and pass the same tests.

| | `try/catch` | neverthrow 8.2 | Effect 4.2 | fp-pack |
|---|---|---|---|---|
| `placeOrder` returns | `Promise<string>` | `ResultAsync<string, Failure>` | `Effect<string, Failure>` | `Promise<string \| SideEffect<Failure>>` |
| A step returns | a value, or throws | `Result` or `ResultAsync` | `Effect` | a value, or `SideEffect` |
| Using the result without a check | compiles | compile error | compile error ¹ | compile error |
| A new failure that `handle` does not know | compiles ² | compile error | compile error | compile error |
| This example bundled, min + gzip | 0.5 kB | 2.3 kB | 34 kB | 0.7 kB |

¹ Until `Effect.runPromise`, which turns a failure back into a rejection.<br />
² `OrderError` only accepts known codes, but nothing makes a step throw an `OrderError`.

<details>
<summary><code>try/catch</code></summary>

<!-- order-workflow: try-catch -->
```typescript
import { STATUS, chargeCard, getStock, sendEmail } from './services.ts';
import type { Order, Reply } from './services.ts';

class OrderError extends Error {
  code: keyof typeof STATUS;
  constructor(code: keyof typeof STATUS) {
    super(code);
    this.code = code;
  }
}

export async function placeOrder(order: Order) {
  if (order.qty <= 0) throw new OrderError('INVALID_QTY');
  const stock = await getStock(order.item);
  if (stock < order.qty) throw new OrderError('OUT_OF_STOCK');
  const payment = await chargeCard(order.card, order.qty);
  if (!payment.ok) throw new OrderError('CARD_DECLINED');
  await sendEmail(order.email, payment.receipt);
  return payment.receipt;
}
// (order: Order) => Promise<string>

export async function handle(order: Order): Promise<Reply> {
  try {
    return { status: 200, body: await placeOrder(order) };
  } catch (error) {
    if (error instanceof OrderError) {
      return { status: STATUS[error.code], body: error.code };
    }
    throw error;
  }
}
```

</details>

<details>
<summary>neverthrow</summary>

<!-- order-workflow: neverthrow -->
```typescript
import { ResultAsync, err, ok, okAsync } from 'neverthrow';
import { STATUS, chargeCard, getStock, sendEmail } from './services.ts';
import type { Order, Reply } from './services.ts';

const validate = (order: Order) =>
  order.qty > 0 ? ok(order) : err('INVALID_QTY' as const);

const checkStock = (order: Order) =>
  ResultAsync.fromSafePromise(getStock(order.item)).andThen((stock) =>
    stock >= order.qty ? ok(order) : err('OUT_OF_STOCK' as const)
  );

const charge = (order: Order) =>
  ResultAsync.fromSafePromise(chargeCard(order.card, order.qty)).andThen(
    (payment) =>
      payment.ok
        ? ok({ ...order, receipt: payment.receipt })
        : err('CARD_DECLINED' as const)
  );

const notify = (paid: Order & { receipt: string }) =>
  ResultAsync.fromSafePromise(sendEmail(paid.email, paid.receipt)).map(
    () => paid.receipt
  );

export const placeOrder = (order: Order) =>
  okAsync(order)
    .andThen(validate)
    .andThen(checkStock)
    .andThen(charge)
    .andThen(notify);
// (order: Order) => ResultAsync<
//   string,
//   'INVALID_QTY' | 'OUT_OF_STOCK' | 'CARD_DECLINED'
// >

export const handle = (order: Order): Promise<Reply> =>
  placeOrder(order).match(
    (receipt) => ({ status: 200, body: receipt }),
    (code) => ({ status: STATUS[code], body: code })
  );
```

</details>

<details>
<summary>Effect</summary>

<!-- order-workflow: effect -->
```typescript
import { Effect } from 'effect';
import { STATUS, chargeCard, getStock, sendEmail } from './services.ts';
import type { Order, Reply } from './services.ts';

export const placeOrder = Effect.fn('placeOrder')(function* (order: Order) {
  if (order.qty <= 0) return yield* Effect.fail('INVALID_QTY' as const);
  const stock = yield* Effect.promise(() => getStock(order.item));
  if (stock < order.qty) return yield* Effect.fail('OUT_OF_STOCK' as const);
  const payment = yield* Effect.promise(() =>
    chargeCard(order.card, order.qty)
  );
  if (!payment.ok) return yield* Effect.fail('CARD_DECLINED' as const);
  yield* Effect.promise(() => sendEmail(order.email, payment.receipt));
  return payment.receipt;
});
// (order: Order) => Effect<
//   string,
//   'INVALID_QTY' | 'OUT_OF_STOCK' | 'CARD_DECLINED'
// >

export const handle = (order: Order): Promise<Reply> =>
  placeOrder(order).pipe(
    Effect.match({
      onSuccess: (receipt) => ({ status: 200, body: receipt }),
      onFailure: (code) => ({ status: STATUS[code], body: code }),
    }),
    Effect.runPromise
  );
```

</details>

**Which one fits?**

- `try/catch` is the shortest. It is enough when callers do not need to tell failures apart.
- neverthrow fits when you want results as objects with methods such as `map`, `mapErr` and
  `orElse`.
- Effect also covers retries, concurrency, dependency injection and tracing. It fits when you
  want those across a whole codebase.
- fp-pack fits when you want typed failures and keep writing functions and Promises.

In all four, an exception that no step expects rejects the Promise, and the compiler does not
notice a result that nobody reads.

### Start with One Function

`placeOrder` is a function that takes an order and returns a Promise, so nothing around it has
to change. Use it in one API handler and leave the rest as it is. If the callers expect
exceptions, throw at the boundary:

<!-- order-workflow: throwing -->
```typescript
import { matchSideEffect } from 'fp-pack';
import { placeOrder } from './fp-pack.ts';
import { STATUS, HttpError, type Order } from './services.ts';

// For callers that expect exceptions
export const placeOrderOrThrow = async (order: Order) =>
  matchSideEffect(await placeOrder(order), {
    value: (receipt) => receipt,
    effect: (failure) => {
      throw new HttpError(STATUS[failure.effect()]);
    },
  });
// (order: Order) => Promise<string>
```

### Also in the Box

- Curried helpers for arrays, objects, strings and control flow, made for `pipe`
- Lazy `stream/*` functions for large or async data
- Zero dependencies; all of `fp-pack` is about 5 kB min + gzip, and unused functions are
  tree-shaken
- [Skills for AI coding agents](#ai-agent-skills-optional), and compile errors that name the
  step and the fix

---

## Table of Contents

- [The Same Workflow, Four Ways](#the-same-workflow-four-ways)
- [Interactive Playground](#interactive-playground)
- [Why fp-pack?](#why-fp-pack)
- [Design Principles](#design-principles)
- [Installation](#installation)
- [Upgrading to 0.24.0](#upgrading-to-0240)
- [Upgrading to 0.23.0](#upgrading-to-0230)
- [Upgrading to 0.22.0](#upgrading-to-0220)
- [Upgrading to 0.21.0](#upgrading-to-0210)
- [Upgrading to 0.20.0](#upgrading-to-0200)
- [Upgrading to 0.19.0](#upgrading-to-0190)
- [Upgrading to 0.18.0](#upgrading-to-0180)
- [Upgrading to 0.17.2](#upgrading-to-0172)
- [Upgrading to 0.17.0](#upgrading-to-0170)
- [Upgrading to 0.16.0](#upgrading-to-0160)
- [Upgrading to 0.15.0](#upgrading-to-0150)
- [AI Agent Skills (Optional)](#ai-agent-skills-optional)
- [Quick Start](#quick-start)
  - [Basic Pipe Composition](#basic-pipe-composition)
  - [Async Operations](#async-operations)
  - [Object Transformation](#object-transformation)
  - [Lazy Stream Processing](#lazy-stream-processing)
- [Custom Utility Authoring Guide](#custom-utility-authoring-guide-for-pipe)
- [API Reference](#api-reference)
  - [Composition](#composition)
  - [Control Flow](#control-flow)
  - [Array](#array)
  - [Object](#object)
  - [Equality & Comparison](#equality--comparison)
  - [Math](#math)
  - [String](#string)
  - [Async](#async)
  - [Stream (Lazy Iterables)](#stream-lazy-iterables)
  - [Nullable](#nullable)
  - [Debug](#debug)
- [Key Concepts](#key-concepts)
  - [SideEffect Pattern](#sideeffect-pattern)
  - [Choosing a Pipe](#choosing-a-pipe)
  - [SideEffect Composition Rule](#sideeffect-composition-rule)
  - [Stream vs Array](#stream-vs-array)
- [What You Get](#what-you-get)
- [Import Paths](#import-paths)
- [Development](#development)
- [Acknowledgements](#acknowledgements)
- [License](#license)

---

## Interactive Playground

The [docs playground](https://superlucky84.github.io/fp-pack/#/playground)
([한국어](https://superlucky84.github.io/fp-pack/#/ko/playground)) has six hands-on
experiments: curryN defaults/optional/rest arguments, readonly order pipelines, object transformations, lazy sync/async
streams, effect short-circuiting and a live type laboratory. Change inputs, try
21 curated cases or edit TypeScript and inspect actual inferred types/errors.
Edited code is type-checked only; runtime controls execute the library examples.

```bash
# Existing docs, including #/ko/playground and #/playground
npm --prefix docs run dev

# Standalone build; starts on the Korean playground
npm run demo:build
python3 -m http.server 8080 --directory demo-dist
```

The normal docs build retains `/fp-pack/` for GitHub Pages. The standalone build
uses `/` and the current checkout's library implementation, not the npm release.
The browser loads the TypeScript compiler only when a type check is requested.

## Why fp-pack?

The core philosophy is simple: **if you know functions, pipes, and currying, you're ready to use it.**

- 🔄 **Pipe-First Philosophy**
  Clean, left-to-right function composition, with [one rule](#choosing-a-pipe) for choosing the pipe.

- ⚡ **SideEffect Pattern**
  Handle errors and side effects declaratively in SideEffect-aware pipelines. Use `pipeSideEffect` / `pipeAsyncSideEffect` to short-circuit on `SideEffect` without breaking composition. Focus on business logic, not error plumbing. Effect types stay precise: the result carries the exact union of everything that can short-circuit.

- 📘 **JavaScript & TypeScript**
  Works seamlessly in JavaScript. Written in TypeScript for robust type inference when you need it.

- 🎯 **Practical & Production-Ready**
  Covers the patterns you write every day—data transformation, composition, control flow, and async operations.

- 🪶 **Lightweight & Modular**
  Zero dependencies and tree-shakeable modules.

- 💧 **Lazy Stream Processing**
  Efficient iterable processing with `stream/*` functions for memory-conscious operations on large datasets.

---

## Design Principles

- **Pipe-centric composition**
  Three pipes cover every pipeline: `pipeAsyncSideEffect` when any step is async, `pipeSideEffect` when a sync step can fail, and `pipe` otherwise. All utilities are designed to work seamlessly in pipe chains.

- **Type-safe by default, without giving up inference**
  Every pipe checks each connection at compile time: a step whose input does not accept the previous step's output is an error. The error starts at the step that does not fit and names both types; when the wrong pipe is the cause, it also names the pipe to use (`Step 2 receives a Promise. Use pipeAsyncSideEffect`). Contextual inference covers 32 steps after the first argument, so inline lambdas, pre-defined functions and curried utilities compose without repeated annotations.

  Works best in value-first pipelines where the input anchors generics. Function-first or from-start pipelines whose first step is generic may need `pipeHint` or a typed first step.

  Choosing a pipe comes down to two questions — is any step async, and can any step fail? → **[Pipe Choice Guide](https://superlucky84.github.io/fp-pack/#/guide/pipe-choice-guide)**

- **Pragmatic error handling**
  The `SideEffect` pattern handles errors declaratively in `pipeSideEffect`/`pipeAsyncSideEffect` and short-circuits on `SideEffect`, so you can keep normal functions.
  The result type is the precise union of the effects your steps can produce (plain `T` when none can).

  **Usage notes:**
  - Call `runPipeResult`/`matchSideEffect` **outside** the pipeline.
  - For an async pipeline, `await runPipeResult(pipeline(input))`. Await the pipeline before `isSideEffect`/`matchSideEffect`; passing its Promise is a compile error.
  - `runPipeResult` returns the precise union (`T | E`); after `isSideEffect` it returns the effect type `E`. Only values you widen yourself (e.g. to `SideEffect<any>`) need generics.

- **Immutable & Pure by default**
  Core utilities avoid mutations and side effects. Any exception is explicitly named (e.g. `tap`, `log`).

- **Stream functions**
  Stream helpers (`stream/*`) provide lazy evaluation for large datasets.

- **Curried by design**
  All multi-argument utility functions are curried or behave like curried functions, enabling partial application and point-free style. This design allows elegant composition in pipes without awkward wrapper functions.

  ```typescript
  // Functions are curried - apply arguments one at a time
  const double = map((n: number) => n * 2);
  const evenOnly = filter((n: number) => n % 2 === 0);

  const result = pipe(
    evenOnly,  // Partially applied filter
    double,    // Partially applied map
    take(5)    // Partially applied take
  )([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  // [4, 8, 12, 16, 20]
  ```

- **Hybrid data-first / data-last**
  `pipe`/`pipeAsync` accept either functions-first (returns a reusable function) or value-first (executes immediately). Value-first improves inference because the first value anchors generics. If the first argument is a function, it is treated as composition; wrap function values with `from` when you need to pass them as data. Use `from` to inject constants (e.g., in `ifElse`/`cond`) or to start a pipeline without input.

  ```typescript
  import { pipe, ifElse, from, filter, map } from 'fp-pack';

  // Use from to return constant values in conditional branches
  const getStatusLabel = ifElse(
    (score: number) => score >= 60,
    from('pass'),    // Constant value instead of (score) => 'pass'
    from('fail')
  );

  const result = getStatusLabel(75); // 'pass'

  // Start a pipeline without input
  const processWithData = pipe(
    from([1, 2, 3, 4, 5]),
    filter((n: number) => n % 2 === 0),
    map(n => n * 2)
  );

  const processed = processWithData(); // [4, 8]
  ```

## Installation

```bash
npm install fp-pack
# or
pnpm add fp-pack
# or
yarn add fp-pack
```

### TypeScript settings

Use `"strict": true` for full type inference. JavaScript and projects with relaxed TypeScript settings can still
use fp-pack. Two settings affect inference in particular.

- With `strictFunctionTypes` off, a saved helper such as `when(() => true, (v: Post) => v)` can return
  `unknown`. Type the predicate parameter too, as in `when((_: Post) => true, (v) => v)`.
- With `strictNullChecks` off, a generic pipeline can lose a callable signature or the input type of a nested
  pipe after several steps. Annotate the nested step, for example `(v: T) => pipe(v, ...)`.

## Upgrading to 0.25.0

You can now write `complement(isNil)` directly in the first branch of `cond`.
For a `string | null` input, `pipe(name, unless(v => v === null, trim))` trims strings
and preserves null. Two-branch `cond` also accepts named handlers after a null check.
Existing wrappers and saved predicates still work.

See the [0.25.0 notes](CHANGELOG.md#0250).

## Upgrading to 0.24.0

For `string[] | number[]`, callbacks in `map` and `filter` now receive `string | number`.
Check `typeof value === 'string'` before calling string methods. For nested transforms in
`pipe(state, evolve(...))`, let TypeScript infer the field and element types from the state.

If a named callback in `cond` or `unless` is checked before the predicate narrows its input,
write `(v) => trim(v)`. In a `cond` list, bind `const notNil = complement(isNil)` before the call.

See the [0.24.0 notes](CHANGELOG.md#0240).

## Upgrading to 0.23.0

The JavaScript behavior is unchanged. TypeScript can now catch mistakes in these cases.

- A saved `when` or `cond` with a plain predicate on `any` can give its handler `unknown`. Type the predicate
  parameter or use the helper in a pipe where the input is known.
- A failed object check on `{} | null` can still leave a string. Allow non-null primitives in the fallback.
- In direct calls and pipes, array guards only keep types compatible with the elements. For example,
  `pipe(values, filter(Array.isArray))` on `(number | number[])[]` gives `number[][]`. A guard for a disjoint
  primitive type can yield `never[]`. Use a wider annotation if you plan to append other values.

Libraries that export `pipeAsyncSideEffect` can emit declarations without adding an explicit type annotation.
See the [0.23.0 notes](CHANGELOG.md#0230).

## Upgrading to 0.22.0

0.22.0 changes only types. `takeWhile` of arrays reads a type guard, as `filter` does:

<!-- inference-usability: takeWhile with a type guard -->

```typescript
import { pipe, takeWhile, complement, isNil, map } from 'fp-pack';

type Post = { id: string };
declare const slots: (Post | null)[];

const readyIds = pipe(
  slots,
  takeWhile(complement(isNil)),
  map((post) => post.id) // post: Post, before: an error, 'post' is possibly 'null'
); // string[]
```

The array is narrower now, so some uses of it give a new error, the same as with `filter`. After
`const leading = takeWhile(complement(isNil), slots)`:

- `leading.push(null)`, `leading.includes(slot)` and `leading.concat(slots)` do not fit a `Post[]`. Declare it with the
  wider type: `const leading: (Post | null)[] = ...`. To join, `[...leading, ...slots]` works as well.
- With a guard for a type that the array cannot have, such as `takeWhile(isText, slots)`, the result is a `string[]`.

`dropWhile` and the `takeWhile` of `fp-pack/stream` are unchanged.

See the [0.22.0 notes](CHANGELOG.md#0220) for the full list.

## Upgrading to 0.21.0

0.21.0 changes only types. `when`, `unless` and `ifElse` know what a predicate from another helper gets:

<!-- inference-usability: when with a predicate from another helper -->

```typescript
import { pipe, when, some, filter } from 'fp-pack';

type Post = { title: string; done: boolean };
declare const posts: Post[];

const open = pipe(
  posts,
  when(
    some((post) => post.done), // post: Post, before: unknown
    filter((post) => !post.done)
  )
); // Post[], before: readonly unknown[]
```

Some values that were `any` have their type now, so mistakes behind them show up:

- Behind a predicate that takes `any`, such as `Array.isArray`, and behind `complement((v) => ...)`. In
  `pipe(ids, unless(Array.isArray, (v) => v.size))` with a `string | string[]`, `v` is a `string` now.
- With `strict: false`, behind every `when((v) => ...)`, `unless` and `ifElse` in a pipe.

A predicate that takes only a part of the value no longer changes its type. After
`let entry = pipe(post, unless(hasTitle, ...))` with a `hasTitle` for `{ title: string }`, `entry` is a
`Post`, and `entry = { title: 'New' }` does not fit. Declare it with the wider type:
`let entry: { title: string } = ...`.

A function that you save first still needs an annotation:
`const hideDone = when(some((post: Post) => post.done), ...)`.

See the [0.21.0 notes](CHANGELOG.md#0210) for the full list.

## Upgrading to 0.20.0

0.20.0 changes only types. `guard` and `cond` use what a type guard says about the value:

<!-- inference-usability: guard and cond read a type guard -->

```typescript
import { pipe, guard, cond, complement, isNil } from 'fp-pack';

declare const nickname: string | null;
declare const post: { title: string } | null;

const name = pipe(nickname, guard(complement(isNil), 'anonymous')); // string, before: string | null

const label = pipe(
  post,
  cond([
    [isNil, () => 'No post'],
    [() => true, (p) => p.title] // p: { title: string }, before: { title: string } | null
  ])
); // string | undefined
```

A narrower type can stop code from compiling:

- A later branch of `cond` asks again for something that an earlier branch took, as in
  `[(v) => v === 'draft', ...], [(v) => v === 'draft' || v === 'live', ...]`. The second branch never
  gets a `'draft'`, so take that comparison out.
- A result of `guard` gets the removed value back, as in `name = null` after
  `let name = pipe(nickname, guard(complement(isNil), 'anonymous'))`. Declare it with the wider type:
  `let name: string | null = ...`.
- A condition with a parameter of type `any` no longer turns the result of `guard`, or of `cond` in a
  pipe, into `any`. Mistakes behind it show up now.

See the [0.20.0 notes](CHANGELOG.md#0200) for the full list.

## Upgrading to 0.19.0

0.19.0 changes only types. `complement` keeps a type guard, so `filter(complement(isNil))` removes
`null` and `undefined` from the type too:

<!-- inference-usability: complement keeps the type guard -->

```typescript
import { pipe, filter, map, complement, isNil } from 'fp-pack';

declare const posts: ({ title: string } | null)[];

const titles = pipe(
  posts,
  filter(complement(isNil)),
  map((post) => post.title) // post: { title: string }, before: { title: string } | null
); // string[]
```

A narrower type can stop code from compiling:

- An array gets the removed value back, as in `rest.push(null)` after
  `const rest = posts.filter(complement(isNil))`. Declare it with the wider type:
  `const rest: (Post | null)[] = posts.filter(complement(isNil))`.
- A filtered array is searched for a value that it cannot have, as in `.includes('draft')` after
  `filter(complement((status) => status === 'draft'))`. The result is always `false`.
- A type guard of your own gives the type of your value and not the wider one that it names:
  `filter(isObject, values)` on a `(Post | string)[]` is a `Post[]`, not an `object[]`.

See the [0.19.0 notes](CHANGELOG.md#0190) for the full list.

## Upgrading to 0.18.0

0.18.0 changes only types. `isNil`, `isEmpty`, `isType`, `hasPath` and `equals` turned the
value into `any` in `when`, `filter` and eight other helpers. Now they keep its type, and
`isNil` is a type guard:

<!-- inference-usability: predicates keep the type -->

```typescript
import { pipeSideEffect, when, isNil, SideEffect } from 'fp-pack';

declare const post: { title: string } | null;

const title = pipeSideEffect(
  post,
  when(isNil, () => SideEffect.of(() => 'not found')),
  (found) => found.title.toUpperCase() // found: { title: string }, before: any
); // string | SideEffect<string>
```

Code that relied on the `any` can stop compiling:

- A property that does not exist, or a value that can still be `null`, is an error now.
- In 0.18.0 the elements after `filter(complement(isNil))` can still be `null` for TypeScript. Later
  versions remove it from the type. In 0.18.0 write `filter((post) => !isNil(post))`, or
  `filter((post): post is Post => !isNil(post))` before TypeScript 5.5.
- A helper that is saved without a value needs a type:
  `const format: (value: number | null) => string = ifElse(isNil, () => '-', (value) => value.toFixed())`.

See the [0.18.0 notes](CHANGELOG.md#0180) for the full list.

## Upgrading to 0.17.2

0.17.1 and 0.17.2 change only types:

- `fp-pack` and `fp-pack/stream` work with `moduleResolution` `Node16` and `NodeNext`, in
  ES modules and in CommonJS files.
- A pipeline saved as a function keeps the exact types of its failures as a step of
  another pipeline, in `ReturnType`, and in `.then(save)` or `.map(save)`. Before, they
  became `SideEffect<unknown>`; annotations and casts that worked around it can go.
- `pipe(save, next)`, where `save` is a saved `pipeSideEffect`, now takes only the plain
  input of `save`. Passing a `SideEffect` to it is a compile error.

See the [0.17.2 notes](CHANGELOG.md#0172) for the full list.

## Upgrading to 0.17.0

0.17.0 gives one rule for [choosing a pipe](#choosing-a-pipe) and makes pipe errors start
at the step that does not fit. At runtime only `runPipeResult` changes: it accepts the
Promise of an async pipeline, so `await runPipeResult(pipeAsyncSideEffect(...))` runs the
effect. `runPipeResult(await pipeline)` works as before.

Some calls that compiled before, but did not do what their types said, now report errors:

- `isSideEffect(promise)` and `matchSideEffect(promise, ...)`, when the Promise can hold a
  `SideEffect`: await the pipeline first.
- `pipeAsync(promise, step)` and `pipeAsyncSideEffect(promise, step)`: pass `await promise`.
  No pipe awaits its input.
- A saved pipeline with an array helper right after a stream step: use the helper from
  `fp-pack/stream`, or put `toArray` before it.

See the [0.17.0 notes](CHANGELOG.md#0170) for the full list.

## Upgrading to 0.16.0

0.16.0 makes inferred types follow what the code returns at runtime, adds
`curryN` for default, optional and rest parameters, and adds an interactive
playground. Some calls that compiled before now report errors because their
types did not match the runtime result:

- Drop output-only type arguments such as `path<string>(keys, obj)` and
  `assocPath<Desired>(keys, value, obj)`; results are inferred from the input.
- Async stream predicates, `flatMap` callbacks and accumulators need an async
  source: add `toAsync`, e.g. `pipe(items, toAsync, filter(async n => ...), toArray)`.
  Accumulator initial values are plain values, not Promises.
- A saved stream pipeline that starts with a stream step now accepts sync and
  async sources. Ending with `toArray` or another collector keeps its result type.
  Ending with an iterator, such as `pipe(map(fn), take(2))`, gives
  `IterableIterator<T> | AsyncIterableIterator<T>`; for a sync iterator write
  `(items: Item[]) => pipe(items, map(fn), take(2))`.
- `compose(...fns)` over a runtime array no longer type-checks. Pass a tuple, or
  fold same-typed functions with `fns.reduceRight((acc, fn) => fn(acc), input)`.

See the [0.16.0 migration notes](CHANGELOG.md#0160) for the full list.

### Inference improvements

Object transforms infer changed properties, defaults retain incoming array elements,
and nonmutating array helpers accept readonly inputs. Literal paths infer from the
source without output generics or `as const`; dynamic paths and paths beyond eight
keys return `unknown`. Deep flattening derives leaves up to sixteen levels.

<!-- inference-usability: object pipeline -->

```typescript
import { pipe, evolve, prop } from 'fp-pack';

const label = pipe(
  { count: 2, name: 'items' },
  evolve({ count: n => n.toFixed() }),
  prop('count'),
  count => count.toUpperCase()
); // string
```

Saved count-only stream steps infer their element type and execution mode from
each input. Async predicates, `flatMap` callbacks and accumulators require an
async or promised source. Use `toAsync` once to cross that boundary; `pipeAsync`
alone does not turn a synchronous iterable into an async iterable. Sync `map`
and `zipWith` can yield Promise elements, which `toArray` resolves.

<!-- inference-usability: async stream boundary -->

```typescript
import { pipe } from 'fp-pack';
import { take, toAsync, filter, map, toArray } from 'fp-pack/stream';

const firstTwo = take(2);
const sync = firstTwo([1, 2, 3]); // IterableIterator<number>
const async = firstTwo(Promise.resolve([1, 2, 3])); // AsyncIterableIterator<number>
const result = pipe(
  [1, 2, 3],
  toAsync,
  filter(async n => n > 1),
  map(n => n.toFixed()),
  toArray
); // Promise<string[]>
```

Single-step `pipe` and `pipeAsync` preserve supported generic unary relationships
such as `identity`. For chains starting with an arbitrary generic function, or
fully staged callbacks supplied before any input context, prefer a value-first
pipeline or declare the reusable function's input contract. See the
[inference review](research/inference-usability/README.md) and
[migration notes](CHANGELOG.md#0160).

## Upgrading to 0.15.0

Choose among `pipe`, `pipeAsync`, `pipeSideEffect` and `pipeAsyncSideEffect` based on async work and early exits. All four now check step compatibility while preserving contextual inference. The four `*Strict` names remain deprecated compatibility aliases until 1.0; replace them with their base names when convenient.

Previously hidden mismatches or missing inference context can now produce compile errors. Prefer `pipe(value, ...)` to anchor generic helpers; use `pipeHint` or a typed first step for reusable generic-first pipelines. SideEffect-aware pipes infer the precise effect union and return plain values when no effect can occur. See the [0.15.0 migration notes](CHANGELOG.md#0150) and [Pipe Choice Guide](https://superlucky84.github.io/fp-pack/#/guide/pipe-choice-guide).

## AI Agent Skills (Optional)

fp-pack includes an AI agent skills package that helps AI coding assistants (Claude Code, GitHub Copilot, Cursor, etc.) automatically write fp-pack-style functional code.

When you have this skills package in your project, AI assistants will:
- Choose the pipe by one rule: `pipeAsyncSideEffect` with any async step, `pipeSideEffect` when a sync step can fail, `pipe` otherwise
- Return `SideEffect.of(...)` for expected failures and handle them once with `matchSideEffect` or `runPipeResult`
- Prefer `stream/*` functions for large datasets
- Write declarative, functional code using fp-pack utilities

### Setup for Claude Code

Copy the skills folder to your project's `.claude/skills/` directory:

```bash
# Unix/macOS/Linux
mkdir -p .claude/skills/fp-pack
cp -R node_modules/fp-pack/dist/skills/fp-pack/* .claude/skills/fp-pack/

# Windows (PowerShell)
New-Item -ItemType Directory -Force -Path .claude/skills/fp-pack
Copy-Item node_modules/fp-pack/dist/skills/fp-pack/* .claude/skills/fp-pack -Recurse

# Or manually create the directory and copy
mkdir -p .claude/skills/fp-pack
cp -R node_modules/fp-pack/dist/skills/fp-pack/* .claude/skills/fp-pack/
```

If your tool expects a single file, point it to `.claude/skills/fp-pack/SKILL.md` or link that file to `.claude/skills/fp-pack.md`.

### Setup for Codex

Copy the Codex skill to your project's `$CODEX_HOME/skills/` directory (default: `~/.codex/skills`):

```bash
# Unix/macOS/Linux
mkdir -p ~/.codex/skills/fp-pack
cp -R node_modules/fp-pack/dist/skills/fp-pack/* ~/.codex/skills/fp-pack/

# Windows (PowerShell)
New-Item -ItemType Directory -Force -Path "$HOME/.codex/skills/fp-pack"
Copy-Item node_modules/fp-pack/dist/skills/fp-pack/* $HOME/.codex/skills/fp-pack -Recurse
```

Once configured, AI assistants will automatically apply fp-pack coding patterns when helping you write code.

> **Note:** The skills package is located at `node_modules/fp-pack/dist/skills/fp-pack/` after installation (includes `SKILL.md`, `examples/`, `reference/`, and `constraints/`). You can also view `SKILL.md` in the [GitHub repository](https://github.com/superlucky84/fp-pack/blob/main/skills/fp-pack/SKILL.md).

### AI Agent Role Add-on (Global)

For agents with system prompt support (OpenCode, custom agents), fp-pack provides a **reusable behavior module** that conditionally enforces fp-pack patterns when fp-pack is detected in the project.

Unlike skills packages which are project-specific, this add-on is attached directly to your agent's system prompt, making it work across all your projects. It automatically activates only when fp-pack is installed.

📖 **[View AI Agent Role Add-on Documentation](https://superlucky84.github.io/fp-pack/#/ai-agent-addon)**

The add-on is located at `node_modules/fp-pack/dist/ai-addons/fp-pack-agent-addon.md` after installation.

## Quick Start

### Basic Pipe Composition

`pipe` composes functions left-to-right. Use functions-first to create a reusable pipeline, or value-first to execute immediately (value-first often improves type inference because the input anchors generics).

```typescript
import { pipe, map, filter, take } from 'fp-pack';

// Synchronous data transformation
const processUsers = pipe(
  filter((user: User) => user.age >= 18),
  map(user => user.name.toUpperCase()),
  take(10)
);

const result = processUsers(users);
```

**Data-first invocation (recommended for inference)**: Pass the input as the first argument to execute immediately.

```typescript
import { pipe, filter, map } from 'fp-pack';

const result = pipe(
  [1, 2, 3, 4, 5],
  filter((n: number) => n % 2 === 0),
  map(n => n * 2)
); // [4, 8]
```

**Constant values with `from` (optional)**: Use `from` to inject constants into pipelines or to start a pipeline with no input.

```typescript
import { pipe, from, filter, map } from 'fp-pack';

const processData = pipe(
  from([1, 2, 3, 4, 5]),
  filter((n: number) => n % 2 === 0),
  map(n => n * 2)
);

const result = processData(); // [4, 8]
```

### Async Operations

```typescript
import { pipeAsyncSideEffect } from 'fp-pack';

type Profile = { name: string; email: string };

// Use it for any async step. Each step receives the awaited value.
const fetchUserProfile = pipeAsyncSideEffect(
  async (userId: string) => fetch(`/api/users/${userId}`),
  async (response): Promise<{ profile: Profile }> => response.json(),
  (data) => data.profile
);

const profile = await fetchUserProfile('user-123'); // Profile
```

Pipelines infer unannotated callbacks through 32 steps after the first argument, including curried helpers. `pipeWithDeps` provides the same value inference while intersecting declared dependency types; its default and deprecated variants have identical checks. Optional/default first parameters remain optional.

For longer chains, compose smaller pipelines to keep inference without adding annotations. A checked fallback also accepts longer chains of already typed functions; callbacks that need missing context are rejected instead of becoming `any`. Explicit `any` and unchecked assertions can still bypass TypeScript checks. When the first argument's type does not distinguish data from a function, use `from(value)` to make the data intent explicit.

### Object Transformation

```typescript
import { pipe, pick, mapValues, assoc } from 'fp-pack';

const rawUserInput = { name: ' Ada ', email: ' ada@example.com ', age: 36, internalId: 1 };

// The input anchors inference for generic object helpers.
const cleanData = pipe(
  rawUserInput,
  pick(['name', 'email', 'age']),
  mapValues((val) => typeof val === 'string' ? val.trim() : val),
  assoc('timestamp', Date.now())
);

// { name: 'Ada', email: 'ada@example.com', age: 36, timestamp: ... }
```

### Lazy Stream Processing

```typescript
import { pipe } from 'fp-pack';
import { filter, map, take, toArray, range } from 'fp-pack/stream';

// Process only what you need - memory efficient
const processLargeDataset = pipe(
  filter((n: number) => n % 2 === 0),
  map(n => n * n),
  take(100),
  toArray
);

// Only processes 100 items, not 1 million
const result = processLargeDataset(range(1, 1000000));
```

## Custom Utility Authoring Guide (for pipe)

When you write your own helpers that should compose cleanly in any pipe, follow these conventions:

- **Data-last arguments** so partial application works naturally in pipelines.
- **Curry multi-argument functions** to make them pipe-friendly.
- **Fixed required-parameter signatures** can use `curry(fn)` directly.
- **Default, optional or rest parameters** can use `curryN(arity, fn)` to choose when enough arguments have arrived. Use a literal count from 0 to 32 that covers the required parameters.
- **Generic or overloaded signatures** should be wrapped with an explicit type alias and a cast to preserve inference.

```typescript
// Fixed signature: curry is enough
function split(separator: string, str: string): string[] {
  return str.split(separator);
}
export default curry(split);

// Generic signature: add a type alias for the curried form
type Chunk = {
  (size: number): <T>(arr: T[]) => T[][];
  <T>(size: number, arr: T[]): T[][];
};

function chunk<T>(size: number, arr: T[]): T[][] {
  // ...
  return [];
}

const curriedChunk = curry(chunk) as Chunk;
export default curriedChunk;
```

`curryN` infers argument and return types from the original function. Every
supplied value counts, including `undefined`; extra valid values in the completing
call are forwarded. Zero returns a function that runs when called, and empty
calls keep positive stages waiting. An uncertain-length spread has an `unknown`
result until its known prefix proves completion. Bind explicit receivers first.

<!-- inference-usability: curryN authoring -->

```typescript
import { curryN, pipe } from 'fp-pack';

const add = (a: number, b = 10) => a + b;
curryN(1, add)(2);            // 12
curryN(2, add)(2)(3);         // 5
curryN(2, add)(2)(undefined); // 12

const addFive = curryN(2, add)(5);
const label = pipe(3, addFive, value => value.toFixed()); // string

const sum = curryN(3, (...values: number[]) => values.reduce((a, b) => a + b, 0));
sum(1)(2, 3, 4); // 10
```

## API Reference

### Composition

Functions for composing and transforming other functions.

- **pipe** - Compose functions left to right (f → g → h)
- **pipeStrict** - *Deprecated* alias of `pipe` (removed in 1.0)
- **pipeWithDeps** - Bind dependencies once and inject them into pipeline steps
- **pipeSideEffect** - Compose functions left to right with SideEffect short-circuiting and precise effect unions
- **pipeSideEffectStrict** - *Deprecated* alias of `pipeSideEffect` (removed in 1.0)
- **compose** - Compose functions right to left (h → g → f)
- **curry** - Transform a function to support partial application
- **curryN** - Curry with an explicit execution count for default, optional and rest parameters
- **partial** - Pre-fill function arguments
- **flip** - Reverse the order of function arguments
- **complement** - Logical negation of a predicate
- **identity** - Return input unchanged
- **constant** - Always return the same value
- **from** - Ignore input and return a fixed value
- **tap** - Execute side effects without changing the value
- **tap0** - Execute side effects without input
- **once** - Create a function that only executes once
- **memoize** - Cache function results for same inputs
- **SideEffect** - Side effect container for SideEffect-aware pipelines
- **isSideEffect** - Type guard for runtime checking whether a value is a SideEffect
- **matchSideEffect** - Pattern match on value or SideEffect
- **runPipeResult** - Execute SideEffect or return value (call OUTSIDE pipelines). An async pipeline's Promise gives a Promise of the result. Results of `pipeSideEffect`/`pipeAsyncSideEffect` are precise, so it returns `T | E` directly. If you widen an input yourself to `SideEffect<any>`/`any`, the result becomes `any`; provide explicit type parameters `runPipeResult<SuccessType, ErrorType>` to recover a safe union. When the input is narrowed to `SideEffect<R>` (e.g. after `isSideEffect`), `runPipeResult` returns `R`. Use `isSideEffect` for precise type narrowing.

### Control Flow

Functions for conditional logic and flow control.

- **ifElse** - Execute different functions based on a condition
- **when** - Apply function only when condition is true
- **unless** - Apply function only when condition is false
- **cond** - Multi-way conditional branching (switch alternative)
- **tryCatch** - Handle exceptions functionally
- **guard** - Early return with default value on condition failure

### Array

Functions for working with arrays. All operations are immutable and return new arrays.

- **map** - Transform each element
- **filter** - Select elements matching a predicate
- **reduce** - Accumulate values into a single result
- **flatMap** - Map then flatten the result
- **find** - Get first element matching predicate
- **some** - Check if at least one element matches
- **every** - Check if all elements match
- **take** - Take first n elements
- **drop** - Skip first n elements
- **takeWhile** - Take elements while predicate is true
- **dropWhile** - Skip elements while predicate is true
- **chunk** - Split array into chunks of specified size
- **zip** - Combine two arrays into pairs
- **zipWith** - Combine two arrays with custom function
- **unzip** - Split array of pairs into two arrays
- **zipIndex** - Pair each element with its index
- **uniq** - Remove duplicate values
- **uniqBy** - Remove duplicates by comparison function
- **sort** - Sort array
- **sortBy** - Sort by comparison function
- **groupBy** - Group elements by key function
- **partition** - Split array by predicate into [true, false]
- **concat** - Concatenate arrays
- **append** - Add element to end
- **prepend** - Add element to start
- **flatten** - Flatten one level deep
- **flattenDeep** - Flatten all levels
- **head** - Get first element
- **tail** - Get all but first element
- **last** - Get last element
- **init** - Get all but last element
- **range** - Generate numeric range
- **scan** - Like reduce but emit intermediate values

### Object

Functions for working with objects and records. All operations are immutable.

- **prop** - Safely access object property
- **propStrict** - Access property and throw if it is null or undefined
- **propOr** - Access property with default value
- **path** - Safely access nested property path
- **pathOr** - Access nested path with default value
- **pick** - Select specified properties
- **omit** - Remove specified properties
- **assoc** - Set property immutably
- **assocPath** - Set nested path immutably
- **dissoc** - Remove property immutably
- **dissocPath** - Remove nested path immutably
- **merge** - Shallow merge objects
- **mergeDeep** - Deep merge objects
- **mergeAll** - Merge multiple objects
- **keys** - Get array of object keys
- **values** - Get array of object values
- **entries** - Get array of [key, value] pairs
- **mapValues** - Transform object values
- **evolve** - Transform object based on schema
- **has** - Check if property exists
- **hasPath** - Check if nested path exists

### Equality & Comparison

Functions for comparing and checking values.

- **equals** - Deep equality comparison
- **includes** - Check containment (string) or deep equality in arrays
- **isNil** - Check if value is null or undefined
- **isEmpty** - Check if value is empty
- **isType** - Check value type
- **gt** - Greater than comparison
- **gte** - Greater than or equal comparison
- **lt** - Less than comparison
- **lte** - Less than or equal comparison
- **clamp** - Constrain value within range

### Math

Mathematical operations and utilities.

- **add** - Addition (curried)
- **sub** - Subtraction (curried)
- **mul** - Multiplication (curried)
- **div** - Division (curried)
- **sum** - Sum of array elements
- **mean** - Average of array elements
- **min** - Minimum value in array
- **max** - Maximum value in array
- **round** - Round to nearest integer
- **floor** - Round down
- **ceil** - Round up
- **randomInt** - Random integer in range

### String

Functions for string manipulation. All operations return new strings.

- **trim** - Remove whitespace from both ends
- **split** - Split string by separator
- **join** - Join array into string
- **replace** - Replace pattern in string
- **toUpper** - Convert to uppercase
- **toLower** - Convert to lowercase
- **startsWith** - Check if string starts with prefix
- **endsWith** - Check if string ends with suffix
- **match** - Match string against regex

### Async

Functions for asynchronous operations.

- **pipeAsyncSideEffect** - Compose async/sync functions, stopping at the first `SideEffect`; the default when any step is async
- **pipeAsyncSideEffectStrict** - *Deprecated* alias of `pipeAsyncSideEffect` (removed in 1.0)
- **pipeAsync** - Compose async/sync functions without early exit; a `SideEffect` is passed on as a value
- **pipeAsyncStrict** - *Deprecated* alias of `pipeAsync` (removed in 1.0)
- **delay** - Wait for specified milliseconds
- **timeout** - Execute promise with timeout limit
- **retry** - Retry failed operations with optional delay
- **debounce** - Debounce function calls (trailing)
- **debounceLeading** - Debounce with leading edge
- **debounceLeadingTrailing** - Debounce with both edges
- **throttle** - Throttle function calls

### Stream (Lazy Iterables)

Memory-efficient lazy evaluation for large datasets. Works with both sync and async iterables.

- **map** - Lazy map over iterable
- **filter** - Lazy filter
- **flatMap** - Lazy flatMap
- **flatten** - Lazy flatten (one level)
- **flattenDeep** - Lazy flatten (all levels)
- **take** - Take first n elements
- **takeWhile** - Take while predicate is true
- **drop** - Skip first n elements
- **dropWhile** - Skip while predicate is true
- **chunk** - Split into chunks
- **zip** - Combine two iterables
- **zipWith** - Combine with custom function
- **find** - Find first matching element
- **some** - Check if any element matches
- **every** - Check if all elements match
- **reduce** - Accumulate values
- **scan** - Emit intermediate accumulations
- **concat** - Concatenate iterables
- **append** - Add element to end
- **prepend** - Add element to start
- **range** - Generate lazy numeric range
- **toArray** - Materialize iterable to array
- **toAsync** - Convert to async iterable

### Nullable

Functions for handling nullable values safely.

- **maybe** - Safely transform nullable values
- **mapMaybe** - Apply function only if value exists
- **getOrElse** - Get value or return default
- **fold** - Handle both Some and None cases
- **result** - Wrap operation in Result type

### Debug

Functions for debugging and development.

- **assert** - Assert condition with error message
- **invariant** - Check invariant contracts
- **log** - Log value and pass through (for debugging pipes)

## Key Concepts

### SideEffect Pattern

**The JavaScript exception problem:** In functional pipelines, throwing exceptions breaks composition—control jumps out of the pipe. To avoid this, you need `try-catch` (which breaks flow) or wrap every function in `Either`/`Result` (which requires `map`/`chain` everywhere). Both solutions make you think about error plumbing instead of business logic.

**The SideEffect solution:** Write normal functions that compose naturally. When you need to terminate early (validation failure, missing data, errors), return `SideEffect.of(() => ...)`. `pipeSideEffect`/`pipeAsyncSideEffect` pipelines automatically stop—no ceremony, no wrappers, no plumbing.

```typescript
import { pipeSideEffect, SideEffect, runPipeResult } from 'fp-pack';

// Optional chaining pattern - return null to gracefully terminate
const findUser = (id: string) => {
  const user = database.get(id);
  return user ? user : SideEffect.of(() => null);
};

const emailPipeline = pipeSideEffect(
  findUser,
  (user) => user.email,        // Skipped if user not found
  (email) => email.toLowerCase()
);

// runPipeResult must be called OUTSIDE the pipeline
const email = runPipeResult(emailPipeline('unknown-id'));
// Returns null without errors - clean optional flow

// Practical: User notification flow
const paymentPipeline = pipeSideEffect(
  validateCard,
  (card) => card.balance >= 100
    ? card
    : SideEffect.of(() => {
        showToast('Insufficient balance');
        logEvent('payment_failed', { reason: 'insufficient_funds' });
        return null;
      }),
  chargeCard,
  sendReceipt,
  (receipt) => ({ success: true, receipt })
);

// runPipeResult must be called OUTSIDE the pipeline
const result = runPipeResult(paymentPipeline(userCard));
// If balance insufficient: shows toast, logs event, returns null
// Otherwise: completes payment and returns success object
```

**Key benefits:**
- Write normal functions—no wrapper types
- Mark exceptional paths explicitly with `SideEffect.of()`
- `pipeSideEffect`/`pipeAsyncSideEffect` automatically short-circuit on `SideEffect`
- `runPipeResult` / `matchSideEffect` must be called **OUTSIDE** the pipeline for proper type safety
- Focus on business logic, not error infrastructure

**Type-safe result handling with `isSideEffect`:**

```typescript
import { pipeSideEffect, SideEffect, isSideEffect, runPipeResult } from 'fp-pack';

const processNumbers = pipeSideEffect(
  (nums: number[]) => nums.filter(n => n % 2 === 1),
  (odds) => (odds.length > 0 ? odds : SideEffect.of(() => 'NO_ODDS' as const)),
  (odds) => odds.map(n => n * 2)
);

const oddsDoubled = processNumbers([1, 2, 3, 4, 5]);
// oddsDoubled: number[] | SideEffect<'NO_ODDS'>

// ✅ CORRECT: Use isSideEffect for type checking
if (!isSideEffect(oddsDoubled)) {
  // TypeScript knows: oddsDoubled is number[]
  const sum: number = oddsDoubled.reduce((a, b) => a + b, 0);
  console.log(`Sum: ${sum}`);
} else {
  const reason = runPipeResult(oddsDoubled); // reason: 'NO_ODDS'
  console.log(`Error: ${reason}`);
}

// ✅ Without narrowing, runPipeResult returns the precise union
const value = runPipeResult(oddsDoubled); // number[] | 'NO_ODDS'

// ⚠️ Inference is lost only if you widen the type yourself
const widened: number[] | SideEffect<any> = oddsDoubled;
const unsafeResult = runPipeResult(widened); // any

// ✅ Provide generics to recover a safe union
const safeResult = runPipeResult<number[], 'NO_ODDS'>(widened); // number[] | 'NO_ODDS'
```

**⚠️ CRITICAL: runPipeResult Type Safety**

`runPipeResult<T, R=any>` has a default type parameter `R=any`. This means:

- ✅ **Precise input types**: `T | SideEffect<'E'>` preserves `T | 'E'` without extra annotations.
- ⚠️ **Widened inputs**: `T | SideEffect<any>` (or `any`) collapses to `any`. Pipe results are never widened; this only happens to values you annotate that way yourself.
- ✅ **With generics**: `runPipeResult<SuccessType, ErrorType>(result)` restores a safe union when inference is lost.
- ✅ **After narrowing**: If the input is `SideEffect<'E'>` (e.g. inside `if (isSideEffect(...))`), `runPipeResult` returns `'E'`.
- ✅ **With isSideEffect**: Use for runtime checking and precise narrowing.

Provide generics when inference is lost; prefer `isSideEffect` for precise narrowing.

### Choosing a Pipe

Look at all the steps and take the first row that matches:

| Your steps | Pipe |
|---|---|
| At least one is async | `pipeAsyncSideEffect` |
| All are sync, at least one can fail | `pipeSideEffect` |
| All are sync, none can fail | `pipe` |

- A step fails by returning `SideEffect.of(() => failure)`. The pipe stops there, and the result type is the exact union of the value and every failure. Without such a step the result is the plain value (`Promise<T>` for the async pipe).
- Pipes do not catch exceptions. Catch the ones you expect inside the step and return a `SideEffect`.
- Handle the result once, outside the pipeline, with `matchSideEffect` or `runPipeResult`.
- If a Promise or a `SideEffect` reaches a step that does not accept it, the compile error names the pipe to use.

`pipeAsync` runs async steps like `pipeAsyncSideEffect` but does not stop at a `SideEffect`: the next step receives it as a value. Use it when you want that. Existing code that uses it keeps working. The `*Strict` variants (`pipeStrict`, `pipeAsyncStrict`, `pipeSideEffectStrict`, `pipeAsyncSideEffectStrict`) are deprecated aliases since 0.15.0.

<!-- inference-usability: golden-path -->
```typescript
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

### SideEffect Composition Rule

**🔄 Critical Rule: SideEffect Contagion**

When an input or step can produce a `SideEffect`, the result includes its precise effect type: `T | SideEffect<E>` (or `Promise<T | SideEffect<E>>` for async). If no effect can occur, the result is plain `T` (or `Promise<T>`). A saved pipeline used as a step adds its own effects in the same way.

While a result can still contain a `SideEffect`, continue with SideEffect-aware pipes. After handling or narrowing away the effect at the boundary, choose the next pipe from its own steps again.

```typescript
import { pipe, pipeSideEffect, SideEffect } from 'fp-pack';

const validateUserPipeline = pipeSideEffect(
  findUser,
  validateAge
);
// Result type: User | SideEffect

// ❌ WRONG - pipe cannot handle SideEffect
const wrongPipeline = pipe(
  validateUserPipeline,  // Returns User | SideEffect
  (user) => user.email   // Type error! SideEffect has no 'email' property
);

// ✅ CORRECT - Keep using pipeSideEffect
const correctPipeline = pipeSideEffect(
  validateUserPipeline,  // User | SideEffect - handled correctly
  (user) => user.email,  // Automatically skipped if SideEffect
  sendEmail
);

// The same rule applies to async pipes
const asyncPipeline = pipeAsyncSideEffect(
  fetchUser,
  validateUser
);
// Result type: Promise<User | SideEffect>

// You must continue with pipeAsyncSideEffect, not pipeAsync
const extendedAsyncPipeline = pipeAsyncSideEffect(
  asyncPipeline,
  processUser,
  saveToDatabase
);
```

### Stream vs Array

Use `stream/*` for:
- Large datasets that don't fit in memory
- Operations that can short-circuit (take, find)
- Processing iterables without materializing to arrays
- Async data sources (AsyncIterable)

```typescript
import { pipe } from 'fp-pack';
import * as Stream from 'fp-pack/stream';

// Memory efficient - processes only 10 items
const first10Evens = pipe(
  Stream.filter((n: number) => n % 2 === 0),
  Stream.take(10),
  Stream.toArray
);

first10Evens(Stream.range(1, 1000000)); // Only processes ~10 items, not 1 million
```

## What You Get

- 🔧 **96+ Utility Functions** - Organized into 10 practical categories
- 🎨 **Composable Design** - Built for pipes, currying, and function composition
- 📦 **Modern Builds** - ESM, CommonJS and browser UMD entry points
- 🌳 **Tree-Shakeable** - Import only what you need
- ⚡ **Zero Dependencies** - No bloat, just pure TypeScript
- 💪 **Full Type Safety** - Strong inference with minimal annotations

## Import Paths

```typescript
// Main library (implement/*)
import { pipe, pipeAsyncSideEffect, map, filter } from 'fp-pack';

// Stream functions (lazy iterables)
import { map, filter, toArray, range } from 'fp-pack/stream';
```

## Development

```bash
# Install dependencies
pnpm install

# Build library
pnpm build

# Run tests
pnpm test

# Run dev server
pnpm dev
```

### Publishing

After merging the release branch into `main`, run from the repository root:

```bash
pnpm install --frozen-lockfile
npm publish
```

The [`prepublishOnly` hook](https://docs.npmjs.com/cli/v11/using-npm/scripts/#npm-publish) runs `pnpm release:check`: type/runtime tests, a fresh library and declaration build, installed-tarball checks, and documentation lint/build. Failed checks stop publication. The build also stamps the packaged skills and agent addon with the package version.

Use `npm publish --dry-run` to exercise this flow without uploading, or `pnpm release:check` to validate locally. Publishing requires npm credentials for this package. The documentation build is included in validation; deploying the site remains a separate hosting step.

## Acknowledgements

fp-pack draws inspiration from excellent functional programming libraries in the JavaScript ecosystem:

- **[Ramda](https://ramdajs.com/)** - A practical functional library that pioneered many of the patterns we use today
- **[Remeda](https://remedajs.com/)** - Strongly influential TypeScript-first utility patterns and ergonomics
- **[lodash/fp](https://lodash.com/docs/4.17.15#fp)** - Data-last, auto-curried utility style for functional composition
- **[fp-ts](https://gcanti.github.io/fp-ts/)** - Advanced functional abstractions (e.g. Reader patterns) that influenced parts of this project
- **[Rambda](https://github.com/selfrefactor/rambda)** - Lightweight Ramda-inspired functional utilities
- **[FxJS](https://github.com/marpple/FxJS)** and **[FxTS](https://github.com/marpple/FxTS)** - Inspired by their exceptional combination of lazy evaluation and functional tooling patterns

## License

MIT
