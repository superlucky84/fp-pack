# Changelog

## 0.25.0

- `cond` narrows the first handler for inline `complement(isNil)` (#37).
- Two-branch `cond` and `unless` accept named handlers after inferred null checks (#38).
  For example, `pipe(name, unless(v => v === null, trim))` preserves null and trims strings.
- Named handlers in `when`, `ifElse`, `unless` and two-branch `cond` also work with
  generic inputs such as `T | null` where `T extends string`.

Runtime behavior is unchanged.

## 0.24.0

- `map`, `filter` and `take` infer the element union for inputs such as `string[] | number[]` (#36).
  Check the element type before using methods specific to one member.
- In generic pipelines, predicates accepting `unknown` preserve the input type (#30). Nullable inputs,
  user-defined guards for missing and defined values, and primitive guards in `cond` narrow more precisely (#34).
  A default of type `T` works in `guard` on `T | null`. An async function can return a synchronous
  pipeline that passes through `R | Promise<R>` (#35). Use `pipeAsync` to await between steps.
- On `string | null`, `when((v) => v !== null, trim)` and the corresponding `ifElse` accept a named handler (#38).
  For `unless` and `cond`, wrap the handler in a lambda if needed. Save `complement(isNil)` before using it
  in a `cond` list (#37).
- Nested predicates in `pipe(state, evolve(...))` get the field type (#39). A mismatched `some` inside
  `when` now reports the error on the predicate. Move any diagnostic suppression to that argument (#40).

Runtime behavior is unchanged.

## 0.23.0

- Saved `when` and `cond` calls no longer infer `any` from a plain predicate on `any`. Annotate the predicate
  parameter to access properties on an otherwise unknown input (#31).
- Array `filter`, `find`, `partition` and `takeWhile` use the element type in direct calls and pipes. A guard
  for `string | null` on `(string | number)[]` keeps only strings. Disjoint types can give `never[]`, and
  `Array.isArray` preserves known inner element types. Code that relied on `any` may now fail to compile (#32, #33).
- The README describes how `strictFunctionTypes` and `strictNullChecks` affect inference (#42).
- Libraries can export `pipeAsyncSideEffect` on its own or alongside `pipeSideEffect` with `declaration: true`.
  TypeScript can refer to the exported types `PipeAsyncSideEffect` and `PipeSideEffect` by name (#41).
- A value of type `{} | null` can still be a string when a guard for `object` fails. `ifElse`, `when`, `unless`,
  `partition` and `complement` now account for this (#29). If a callback expected only `null`, let TypeScript
  infer its parameter and check for `null` before handling the other values.

## 0.22.0

- `takeWhile` of arrays reads a type guard, as `filter` does. After `takeWhile(complement(isNil))` the elements are no
  longer `null` or `undefined` for TypeScript, and after `takeWhile((shape) => shape.kind === 'circle')` they are
  circles. The same for a guard of your own. With one that takes `unknown`, `pipe(posts, takeWhile(isPost))` was an
  `unknown[]` and is a `Post[]` now. The `takeWhile` of `fp-pack/stream` could do this before.
- **You can get new compile errors** where the array is narrower now, the same as with `filter`:
  - an array that is joined with the whole list, is searched for one of its elements or gets the removed value back:
    `leading.concat(posts)`, `leading.includes(post)`, `leading.indexOf(post)` or `leading.push(null)` after
    `const leading = takeWhile(complement(isNil), posts)`. Declare it with the wider type,
    `const leading: (Post | null)[] = ...`. To join, `[...leading, ...posts]` works as well;
  - a condition that is never true for the value, such as `takeWhile(isText, posts)` with a `Post[]`: the result is a
    `string[]` and does not fit where a `Post[]` is wanted;
  - in a function with a type parameter, `<T>(xs: T[]): T[] => takeWhile(isText, xs)`, for the same reason.
- `takeWhile(Array.isArray, values)` gives `any[][]`, as `values.filter(Array.isArray)` does.
- The runtime code is unchanged.
- Documentation: pages for `takeWhile`, `dropWhile`, `flatten` and `zipWith` of arrays, in English and Korean. Links
  that opened the home page because their page or function does not exist are fixed.

## 0.21.0

- `when`, `unless` and `ifElse` know what a predicate from another helper gets. In
  `pipe(posts, when(some((post) => post.done), map((post) => post.title)))` both `post` are a `Post` without an
  annotation. Before, `post` was `unknown`, and the result a `readonly unknown[]`. The same for `every`, `complement`
  and nested helpers, for `values.map(when(...))` and `promise.then(when(...))`, and with the value as the last
  argument.
- A predicate that takes more than the value does not change its type any more. `pipe(post, when(isPost, ...))` with a
  guard for `unknown` was `unknown`, and with a predicate for `{ id: string }` the callback got only the `id`. Both
  keep the `Post` now.
- **You can get new compile errors** where a type was `any` or wider before:
  - behind a predicate that takes `any`, such as `Array.isArray`, and behind `complement((v) => ...)` with a callback in
    place: the value was `any` there and has its type now, so mistakes show up;
  - with `strict: false`, behind every `when((v) => ...)`, `unless` and `ifElse` in a pipe, for the same reason;
  - a variable that gets another value later: after `let entry = pipe(post, unless(hasId, ...))` with a predicate for
    `{ id: string }`, `entry` is a `Post` and `entry = { id: 'a' }` does not fit. Declare the wider type;
  - in a function with a type parameter, `map` behind `unless(some(...), map((x) => [x]))`, where the value is one of
    two kinds of arrays. A plain predicate had this error before;
  - `pipe(shape, ifElse(complement(isText), () => '', identity), trim)` with a guard that is never true for a shape. The
    branch that no value reaches has the type of the value now, as with the value as the last argument.
- Still `unknown`: the parameter in a function that is saved first, `const change = when(some((post) => ...), ...)`, in
  the form `when(some((post) => ...))(...)`, in the last function of `compose`, and in an `evolve` without its value.
  Annotate it there.
- The runtime code is unchanged.

## 0.20.0

- `guard` uses what a type guard says: `guard(complement(isNil), 'anonymous')` on a `string | null` is a `string`,
  and was a `string | null` before. The same for a guard of your own and for a condition that TypeScript reads as
  one, `guard((v) => v !== null, 'anonymous')`.
- `cond` does the same for each branch. The callback gets what the guard of its branch accepts, and the branches
  after it, conditions and callbacks, get what is left:
  `cond([[isNil, () => 'none'], [() => true, (post) => post.title]])` on a `Post | null` needs no check of `post`
  any more. This works for the first sixteen branches; the ones after them share what the sixteenth leaves. The
  result still contains `undefined`.
- A `cond` that is saved in a variable and starts with a condition for any value, such as `isNil`, can be called
  with values of different types. Most of these lists were rejected before.
- **You can get new compile errors** where a type is narrower now:
  - a comparison in a later branch of `cond` with a member that an earlier branch took:
    `[(v) => v === 'draft', ...], [(v) => v === 'draft' || v === 'live', ...]`. The second branch never gets a
    `'draft'`, so take that comparison out;
  - a result of `guard` that gets the removed value back: `let name = pipe(nickname, guard(complement(isNil), 'a'))`
    and then `name = null`. Declare the wider type, `let name: string | null = ...`;
  - without `strictNullChecks`, the callback of an `isNil` branch that uses its value as if it were there. With
    `strictNullChecks` this was an error before;
  - a `cond` that is saved in a variable, has a first condition for `unknown` and generic functions such as
    `identity` as callbacks: the result is `unknown` now. Before, it was that or the type of the value, depending on
    the code in front of it. Write the list where it is used, or annotate the first condition;
  - a `guard`, or a `cond` in a pipe, whose condition has a parameter of type `any`: the result has the type of the
    value now and was `any` before, so mistakes behind it show up. A `cond` that is saved in a variable keeps `any`;
  - a `cond` that is saved in a variable, starts with a generic condition such as `complement(isNil)` and has the
    `complement` of a guard that takes only some types behind it. Most of these lists were rejected before. Annotate
    the first condition, or write the list where it is used;
  - `compose((v) => v.length, guard(check)(fallback))`: `v` needs an annotation, as it did with
    `guard(check, fallback)`.
- Not read as a guard: `complement(isNil)` written inside of the list of `cond`. The branch gets the whole value, as
  before. Put `isNil` first, or save it: `const notNil = complement(isNil)`.
- Still rejected: a function passed by name behind a condition without an annotation,
  `cond([[(v) => v !== null, trim], ...])` on a `string | null`. Write `(v) => trim(v)`, or annotate the condition,
  `(v: string | null) => v !== null`.
- The runtime code is unchanged.

## 0.19.0

- `complement` keeps a type guard. After `filter(complement(isNil))` the elements are no longer `null` or
  `undefined` for TypeScript, without an annotation. The same goes for `find`, `partition` and
  `values.filter(complement(isNil))`, and inside a function with a type parameter.
- `when`, `unless` and `ifElse` know both sides of `complement(isNil)`: `when(complement(isNil), (post) => post.id)`
  on a `Post | null` is `string | null`. The same for a guard of your own for a value that is there, written
  `value is NonNullable<T>` or `(value: T | null | undefined) => value is T`. The second form was rejected in most
  places before.
- The opposite of a guard for some members of a union is a guard for the others:
  `filter(complement((shape) => shape.kind === 'circle'))` gives the squares. For a guard that picks a part of one
  type, such as the admins among all users, `complement` is a plain predicate as before.
- `unless` accepts a declared result: `const text: string = pipe(size, unless((v) => typeof v === 'string', String))`
  for a `string | number` was rejected before.
- A guard that takes more than the value gives what the two have in common. `filter(isObject, values)` on a
  `(Post | string)[]` is a `Post[]` and no longer an `object[]`. The same for `find`, `partition`, `when` and
  `ifElse`, each with the value as the last argument, and for `filter`, `find` and `takeWhile` of `fp-pack/stream`.
  Declaration files write a saved step of a stream with the new type `GuardKept`.
- **You can get new compile errors** where a type is narrower now:
  - a filtered array that gets the removed value back or is searched for it: `rest.push(null)` after
    `const rest = values.filter(complement(isNil))`, or `.includes('draft')` after
    `filter(complement((status) => status === 'draft'))`. Declare the array with the wider type,
    `const rest: (Post | null)[] = ...`;
  - `notNil(post) ? 0 : post.id` with a saved `complement(isNil)`: a `post` that cannot be `null` for TypeScript is
    `never` on the other side, as with `isNil`;
  - a callback that does not fit the value without `null`: `when(isPresent, prop('id'))` on a `string | null`, or a
    check that is always true now, `(fn) => (fn ? fn : other)` for a function;
  - a callback or a later step that uses the type of the guard where the value has a narrower one: with a guard
    `value is unknown[]`, `when(isList, (list) => list.concat([1]), value)` on a `string | string[]`;
  - a condition that is never true for the value, for example `filter(complement(isText), texts)` on a `string[]`,
    where the result was declared as a `string[]`. Without `strictNullChecks` this includes a condition that only a
    `null` meets;
  - in a function with a type parameter, `<T extends string | number>(xs: T[]): (string | number)[] =>
    filter(complement(isText), xs)` when the parameter of `isText` also takes `null`. Write the guard for the type
    of the value.
- The runtime code is unchanged.

## 0.18.0

- `isNil`, `isEmpty`, `isType`, `hasPath` and `equals` keep the type of the value. Used in `when`,
  `unless`, `ifElse`, `guard`, `cond`, `filter`, `find`, `partition`, `takeWhile` or `dropWhile`, they
  turned it into `any`, and nothing after that step was checked.
- `isNil` is a type guard. After `when(isNil, () => SideEffect.of(...))` the next step
  gets the value without `null` and `undefined`, without an annotation. This also works inside a
  function with a type parameter, in `if (isNil(value)) return;` and in `values.filter(isNil)`.
- A step of an async pipe may return a value or a Promise of another type:
  `pipeAsync(post, when(isNil, async () => 0), ...)`. A Promise inside a Promise is awaited in the type
  too, as it is at runtime. Declaration files write these steps with the new type `PipeAsyncReturn`.
- `when` and `unless` use what a type guard says about the value that they leave as it is:
  `when(isNil, () => 'anon')` on `string | null` is `string`, not `string | null`. The same goes for a
  predicate that TypeScript 5.5 and later read as a type guard, such as `(v) => v === 'draft'`.
- A callback with an annotated parameter, `unless(isNil, (post: Post) => ...)`, no longer makes the
  step reject `null`.
- **You can get new compile errors** where the code relied on the `any`:
  - a misspelled property, a value that can still be `null` after another predicate, or a comparison
    with a value that is ruled out or that the type never has, `(v) => v === true` for a `Post | null` or
    `v instanceof Error` for a `string`;
  - the elements after `filter(complement(isNil))`, which can still be `null`: `complement` says nothing
    about the type. Write `filter((v) => !isNil(v))`, or `filter((v): v is Post => !isNil(v))` before
    TypeScript 5.5;
  - a default value of `guard` that does not fit: `guard(isEmpty, 0, name)` for a `string`;
  - a helper that is saved without a value, `const format = ifElse(isNil, () => '-', (v) => v.toFixed())`.
    Nothing says what `v` is. Write `const format: (v: number | null) => string = ...`, or annotate the
    predicate: `ifElse((v: number | null) => v === null, ...)`;
  - the same for `when(isNil, fn)` as the first step of a saved pipeline, and for `when(isNil)(fn)`: the
    next step gets `{}`, or `unknown` after another predicate. Write
    `when((post: Post | null) => post === null, fn)`, or `when(isNil, fn)`;
  - in a function with a type parameter, a generic type guard of your own with a callback that returns the
    value in something else, `pipe(x, unless(isMissing, (v) => [v]), ...)`. `isNil` is accepted. Annotate the
    parameter: `(v: T | null) => [v]`;
  - in such a function, the awaited result of the synchronous `pipe` after a step that returns
    `R | Promise<R>`. Use `pipeAsync`;
  - a value that cannot be `null` for TypeScript is `never` inside `if (isNil(value))`;
  - with `strict: false`, a saved helper whose only type is the annotation of its callback:
    `when(() => true, (v: Post) => v)` gives `unknown`. Write the type of the function.
- Two results are wider than before. `when(isNil, (v) => (v ? v : 'z'), size)` for a `'s' | null` is `string`
  and not `'s' | 'z' | null`. A callback of the type `(...args: any[]) => any` gives `any`, as every callback
  that returns `any`.
- `guard` can be saved with `isNil` and the like: `const orAnon = guard(complement(isNil), 'anon')` takes
  every value and returns its type or that of the default. So does `guard(complement(isNil))('anon')`.
- A saved SideEffect pipeline can be called when its first step is a helper with a generic predicate
  of your own.
- The runtime code is unchanged.

## 0.17.4

- Libraries that use fp-pack build with `declaration: true` again. Exporting a generic
  function that uses a pipe, for example `<T extends { id: number }>(x: T) => pipe(x, fn)`,
  failed since 0.17.0 with "The inferred type of ... cannot be named" (TS2742, TS2883).
  The same happened since 0.16.0 with `merge` and `mergeDeep`, also for
  `export const withDefaults = mergeDeep({ retry: 3 })`, and an `assocPath` with five
  keys failed with TS7056.
- Declaration files now contain the right type where they silently had `any`
  (`flattenDeep`, `curry` with six or more arguments), a wrong type (`path` with a generic
  path), or a type that stopped the compiler (`runPipeResult` in a generic function).
- The types in such declaration files are exported from `fp-pack`, most of them with the
  prefix `Pipe`. They are for the compiler; you do not need to use them.
- A `path` or `assocPath` with exactly eight keys, and `flattenDeep` with exactly sixteen
  levels, have their type instead of `unknown`, as documented.
- One limit of TypeScript 5 and 6 stays: an exported object that holds both SideEffect
  pipes needs a type, `{ pipeSideEffect: typeof pipeSideEffect; ... }`, as before.
- The runtime code is unchanged.

## 0.17.3

Documentation only. The code and the types are the same as in 0.17.2.

- The skill says what to do when a lambda without a parameter type hides the `PipeError`
  text of a type error: change the pipe if the error is in a step, handle the result if it
  is after the pipe. Before, it gave wrong advice when the pipe was the wrong one.
- README and home page open with a typed error pipeline and compare it with `try/catch`,
  neverthrow and Effect. The four versions, their tests and the measurements are in
  `examples/order-workflow`.

## 0.17.2

- A pipeline saved as a function keeps the types of its failures wherever it is used: as
  a step of `pipe`, `pipeAsync`, `pipeSideEffect`, `pipeAsyncSideEffect` or
  `pipeWithDeps`, in `ReturnType`, and as a callback in `.then(save)` or `.map(save)`.
  Before, the result had `SideEffect<unknown>` instead of, for example,
  `SideEffect<'INVALID'>`, also when the saved pipeline could not fail.
- A `SideEffect` given to a pipeline whose first step takes `unknown`, or that starts with
  `from()`, now appears in the result type.
- **New compile error:** `pipe(save, next)` and `pipeAsync(save, next)`, where `save` is a
  saved `pipeSideEffect` or `pipeAsyncSideEffect`, give a function that takes the plain
  input of `save`. They also accepted any `SideEffect` and lost its type.
- Editors show a saved pipeline as one signature instead of two overloads. The types in it
  (`AnySideEffect`, `PassedOn`, `EffectOf`, `EffectOfInput`, `MaybeSideEffect`) are
  exported, so that declarations of your own pipelines can name them.
- The runtime code is unchanged.

## 0.17.1

- The types work with `moduleResolution` `Node16` and `NodeNext`. Every import from
  `fp-pack` and `fp-pack/stream` failed there with "has no exported member", because the
  published declarations imported each other without file extensions.
- Projects that use `require` get their own CommonJS declarations (`.d.cts`), which
  TypeScript needs with `module` `Node16` and `Node18`.
- The API, the runtime code and the types for bundlers are unchanged.

## 0.17.0

- Skills, agent add-on, README and docs give one rule for choosing a pipe:
  `pipeAsyncSideEffect` when any step is async, `pipeSideEffect` when all steps are sync
  and one can fail, `pipe` otherwise. It replaces "`pipe`/`pipeAsync` for 99% of cases".
  `pipeAsync` is unchanged and documented for passing a `SideEffect` on as a value.
- `runPipeResult` accepts the Promise of an async pipeline and returns a Promise of
  the result, so `await runPipeResult(pipeAsyncSideEffect(...))` runs the effect.
  Before, it returned the Promise unchanged and the awaited result could still be a
  `SideEffect` whose effect never ran. `runPipeResult(await pipeline)` works as before.
  Any value with a `then` method counts as a Promise, as with `await`, so a lazy query
  builder passed to `runPipeResult` now runs and comes back as a Promise.
- **New compile error:** `isSideEffect` and `matchSideEffect` reject the Promise of a
  pipeline that can produce a `SideEffect`. They treated it as a success. Await the
  pipeline first. A Promise without a `SideEffect` inside is still accepted.
- A type error in `pipe`, `pipeAsync`, `pipeSideEffect`, `pipeAsyncSideEffect` and
  `pipeWithDeps` now starts at the step that does not accept its input. Before, a
  step's own parameter type could change what the previous step was inferred to
  return, so the error often pointed at a correct step or at the whole call. The
  runtime is unchanged.
- When the cause has a direct fix, the message says it: `Step 2 receives a Promise.
  Use pipeAsyncSideEffect`, `Step 2 receives a SideEffect. Use pipeSideEffect`,
  `Step 1 receives a Promise. Await the input before the pipe`,
  `Step 2 needs more than one argument. Wrap it: (value) => step(value, ...)`.
- A pipeline over a type parameter compiles when its steps fit the constraint, such as
  `<T extends string>(x: T) => pipe(x, (s) => s.length)`. Before, `s` had no usable type
  and correct steps were rejected. Steps that do not fit are still errors.
- **New compile error:** `pipeAsync(promise, step)` and
  `pipeAsyncSideEffect(promise, step)` compiled when `step` accepts the resolved
  value, although the pipes await what steps return, not the input. The step
  received the Promise itself. Pass `await promise`, or start with a function that
  returns the Promise.
- **New compile error:** a saved pipeline with an array helper after a stream step,
  such as `pipe(streamFilter((s: string) => s !== ''), map((s: string) => s.length))`,
  compiled although the array helper receives an iterator. It throws on engines
  without iterator helpers and otherwise returns an iterator typed as an array. Use
  the `fp-pack/stream` helper, or put `toArray` before the array helper.
- `pipe<Input>(input, step)` with only the first type argument now compiles; the
  result is `unknown`. Infer every type argument to keep the result type.

## 0.16.0

- Add an EN/KO interactive playground with six experiments, 21 checked runtime
  presets, random challenges and an editable TypeScript worker that reports real
  inferred types and diagnostics against this checkout. Build a standalone demo
  with `npm run demo:build`; existing GitHub Pages docs keep their base path.

- Add `curryN(arity, fn)` with inferred grouped/reusable partial applications for
  default, optional and rest parameters. Literal counts 0–32 control execution;
  undefined counts as a supplied value, and extra valid arguments are forwarded.
  Zero waits for an explicit call. Export `CurriedN`, `CurriedArgs` and `CurryArity`;
  existing `curry` behavior is unchanged.

- Stream partial applications retain source element types and sync/async mode.
  Async predicates/flatMap/accumulators require `toAsync(input)` or another async
  input; previously accepted sync input combinations could silently misbehave.
  A saved pipeline that starts with a stream step keeps its element types and now
  accepts sync or async sources; ending with `toArray` or `reduce` gives the same
  result type as before. Ending with an iterator (`pipe(map(fn), take(2))`) gives
  `IterableIterator<T> | AsyncIterableIterator<T>` until it is called; for a sync
  iterator, start from the value, wrap it in a function with a typed input, or use
  `pipeHint`. Stream helper types (`InputFor`, `InputItem`, `IteratorResultFor`,
  `ScalarResultFor`, `CombinedIterator`, ...) are exported so inferred stream steps
  and saved pipelines can be exported with declarations.
  Strings are valid stream inputs; deep flattening preserves string leaves.
  Zip operations close both inputs when consumption stops early or the shorter
  input ends. An async input rejection is reported at once; the other input
  closes after its pending read settles instead of delaying the error.
  Stream flatten/flattenDeep derive leaves from the source; remove old output-only
  generic arguments. Flattening promised inner iterables needs an async source.
- Staged conditionals infer each handler's result when supplied; type guards
  narrow branch callback inputs. `cond`/`fold` support heterogeneous results.
  `curry` supports grouped calls through every remaining 2–5 argument stage.
  `compose` rejects incompatible connections instead of returning never/any.
  Its untyped `Array` catch-all overload is removed, as `pipe`'s was in 0.15.0,
  so `compose(...fns)` over a runtime array no longer type-checks. Pass a tuple
  (`as const` works) or fold same-typed functions with
  `fns.reduceRight((acc, fn) => fn(acc), input)`.
  `pipe`/`pipeAsync` preserve supported single-step generic relationships;
  `matchSideEffect` keeps the effect payload type in its handler.
- Optional evolve tables retain the source type when a transformer is absent;
  deep merge includes enumerable symbol keys. Stream accumulators require a
  non-Promise initial value and an async source when the accumulator is async.

- Object transformations preserve changed property types; shallow/deep merge model
  actual right-hand overwrite precedence instead of intersecting conflicting values.
- Nonmutating array helpers accept readonly inputs. `drop` preserves its existing
  no-op reference identity and therefore retains readonly outputs for readonly inputs.
- Optional properties work in curried `prop`/`pick`/`omit`; required `prop` reads
  no longer add undefined. Array `find` and `partition` preserve type guards.
- Nullable defaults, including empty arrays, infer from the incoming value.
- Paths and deep array flattening derive results from input types. Remove old
  output-only type arguments such as `path<string>(keys, object)` and
  `assocPath<DesiredOutput>(keys, value, object)`; use inferred calls instead.
  `flattenDeep`'s generic describes its input element, not an asserted output.
  Literal paths infer without `as const`; dynamic paths and recursion beyond the
  documented type budget remain unknown.

## 0.15.0

### Highlights

- **Every pipe is type-safe by default.** A step whose input does not accept the previous step's output is now a compile error in `pipe`, `pipeAsync`, `pipeSideEffect` and `pipeAsyncSideEffect` — including the shape reported in [#5](https://github.com/superlucky84/fp-pack/issues/5). Previously these mismatches could silently resolve to `never` or `(input: any) => any`. Error messages name the mismatch (`PipeError<number, string>`).
- **Better inference, not worse.** Inline lambdas inside generic helpers now infer in function-first pipelines too, e.g. `pipe(double, tap((x) => x.toFixed()), addTen)` (this used to be `any`).
- **Precise SideEffect types.** `pipeSideEffect` / `pipeAsyncSideEffect` return the exact union of effects (`string | SideEffect<'NOT_FOUND' | 'INVALID'>`), or plain `T` when no step can return a `SideEffect`. `runPipeResult(result)` is therefore precise without explicit generics.
- **Four pipes instead of eight.** `pipeStrict`, `pipeAsyncStrict`, `pipeSideEffectStrict` and `pipeAsyncSideEffectStrict` are now deprecated aliases of the base pipes and will be removed in 1.0.
- **Inference without repeated annotations**, including 32 steps after the first argument and `pipeWithDeps` value parameters. Longer chains of already typed functions use a checked fallback; split longer inline chains to preserve contextual inference.
- **Equivalent wrapper guarantees.** Default and deprecated variants share the same `pipeWithDeps` inference and mismatch checks, including `from()`.
- **Optional/default pipeline inputs remain optional.**
- Verified on TypeScript 5.9.3, 6.0.3 and 7.0.2; the build toolchain stays on 5.9.
- **Working CommonJS exports.** `require('fp-pack')` and `require('fp-pack/stream')` now resolve to `.umd.cjs` bundles. Existing browser `.umd.js` paths remain available.
- **Publication checks run automatically.** `npm publish` validates types, runtime behavior, the installed tarball and documentation, and rebuilds the package with versioned AI guidance. The tarball now includes this changelog and excludes type-test declaration fixtures from `dist`.

### Migration

Pipeline execution behavior is unchanged. The pipeline changes are type-level; package entry points also repair CommonJS loading.

1. **Replace the deprecated aliases** at your convenience: `pipeStrict` → `pipe`, `pipeAsyncStrict` → `pipeAsync`, `pipeSideEffectStrict` → `pipeSideEffect`, `pipeAsyncSideEffectStrict` → `pipeAsyncSideEffect`.
2. **New compile errors expose mismatches or missing inference context** that older overloads hid. Typical fixes:
   - Function-first pipeline that starts with a generic step gives TS no input type:
     ```ts
     // before (was silently `(input: any) => any`)
     const sortedUnique = pipe(uniq, sort((a: string, b: string) => a.localeCompare(b)));
     // after (reusable function; the input anchors inference)
     const sortedUnique = (values: string[]) =>
       pipe(values, uniq, sort((a, b) => a.localeCompare(b)));
     ```
     `pipeHint` or a typed first step also works.
   - Unary pipelines called with several arguments: `pipe(range, toArray)(0, 5)` → `pipe(range(0, 5), toArray)`.
   - A `Promise`-returning step inside sync `pipe` → use `pipeAsync`.
3. **`pipeSideEffect` result types are narrower.** `T | SideEffect<any>` becomes `T | SideEffect<E>` or plain `T`. The new types are assignable to the old ones, so annotations like `const r: T | SideEffect<any> = …` keep compiling. Code that relied on `runPipeResult(...)` being `any` now gets the precise union.
4. **`pipeWithDeps`** now rejects incompatible steps for every variant, preserves precise effect types, and infers intermediate values without repeated annotations. Declare dependency contracts at the steps that use them; their intersection determines the final deps argument.
5. **Long inline chains:** contextual inference covers 32 steps after the first argument. Compose smaller pipelines beyond that boundary. The fallback no longer accepts unannotated callbacks by inventing `any`.
