# REQUIREMENTS — Inference Usability

## Feature — `takeWhile` of arrays reads a type guard (2026-12-25)

`filter`, `find`, `partition` and the `takeWhile` of a stream read a type guard. The `takeWhile` of arrays did not, and
with a guard that takes `unknown` the elements became `unknown`:

```ts
declare const posts: (Post | null)[];
pipe(posts, takeWhile(complement(isNil)), map((post) => post.id)); // 0.21.0: error, 'post' is possibly 'null'
declare const isPost: (value: unknown) => value is Post;
pipe(posts, takeWhile(isPost)); // 0.21.0: unknown[]
```

| ID | Requirement | Validation |
|---|---|---|
| TW-01 | `takeWhile` with a type guard gives an array of what the guard accepts: in a pipe, with the value as the last argument, one argument at a time, saved in a variable, as a callback of `map` and `then`, and in a function with a type parameter | `takeWhile.type-test.ts` |
| TW-02 | The result is that of `filter` for the same predicate and the same list, also for a guard that takes more than the value | same file; generated calls compared with `filter` |
| TW-03 | A predicate that is no guard, and explicit type arguments, give what they gave in 0.21.0. The runtime code is unchanged | same file; generated calls and the built JavaScript compared with 0.21.0 |
| TW-04 | Where a type is narrower now, a wrong use is an error. Every new error is one that `filter` has too | same file; generated calls |
| TW-05 | Works in the installed package on TS 5.9, 6.0 and 7.0 and through written declaration files | `check-packed-pipe.mjs` with `declarations.type-test.ts` |
| TW-06 | The documentation has a page for `takeWhile` of arrays, in English and Korean, and no link in it leads to a page that does not exist | every link compared with the routes; the cards of the changed pages clicked in a browser |

Non-goals: `dropWhile`. What it leaves can contain every element again, so a guard says nothing about the result.

Known limits, the same as in `filter`:

- For a guard that is never true for the value, such as `isText` on a `Post[]`, the result has the type of the guard,
  `string[]`, and is not empty for TypeScript.
- In a function with a type parameter, `<T>(xs: T[]): T[] => takeWhile(isText, xs)` is rejected: the result is a
  `string[]`. Leave out the declared result, or write the guard for T.
- `takeWhile(Array.isArray, values)` gives `any[][]`, as `values.filter(Array.isArray)` does. In 0.21.0 the elements kept
  their type.

## Feature — `when`, `unless` and `ifElse` take a predicate from another call (2026-12-25)

In 0.20.0 `guard` and `cond` can read a predicate that another helper makes. In `when`, `unless` and `ifElse` its
callback did not know what it gets, and a predicate for more than the value made the value wider:

```ts
declare const posts: Post[];
pipe(posts, when(some((p) => p.done), map((p) => p.title))); // 0.20.0: 'p' is of type 'unknown'
declare const isPost: (value: unknown) => value is Post;
pipe(post, when(isPost, (p) => ({ ...p, title: '' }))); // 0.20.0: unknown
```

| ID | Requirement | Validation |
|---|---|---|
| PC-01 | In a place that hands in the value, the callback of a predicate from another call gets the type of the value: `when(some((p) => p.done), ...)` with `some`, `every`, `complement` and nested ones, in a pipe, as a callback of `map` and `then`, for a function with a declared type, and in a function with a type parameter. The result is a plain array, `Post[]`, and not `readonly unknown[]` | `predicate-calls.type-test.ts` |
| PC-02 | A wrong use of the element in such a callback, and of the result behind it, is an error | same file |
| PC-03 | A predicate that takes more than the value, `unknown`, `any` or a part of it, does not change the type of the value for the callbacks and the result | same file |
| PC-04 | Every other call keeps the type of 0.20.0: type guards, a saved function, one argument at a time, explicit type arguments, a value of type `any`, literals of a callback in `compose` and what such a composed function takes, without `strictNullChecks`. A new error is a mistake in the call. Exception: see the known limits. The runtime code is unchanged | existing type tests; generated calls and the built JavaScript compared with 0.20.0; `predicates.loose.type-test.ts` |
| PC-05 | Works in the installed package on TS 5.9, 6.0 and 7.0 and through written declaration files | `check-packed-pipe.mjs` with `declarations.type-test.ts` |

Non-goals: `takeWhile` of arrays does not read a type guard. It does since TW-01.

Known limits, all but the last two pinned in `predicate-calls.type-test.ts`:

- Where nothing says what the value is, `p` in `some((p) => ...)` is `unknown`, as in 0.20.0: a function that is saved in
  a variable, `when(some((p) => p.done), ...)`, one argument at a time, `when(some((p) => p.done))(...)`, the last
  function of `compose`, which runs first, and an `evolve` without its value, also in a pipe:
  `pipe(state, evolve({ posts: when(some((p) => p.done), ...) }))`. Annotate the parameter, `some((p: Post) => p.done)`.
- In a function with a type parameter `map` does not take a value that is one of two kinds of arrays:
  `<T>(xs: T[]) => pipe(xs, unless(some((x) => x === null), map((x) => [x])), map((x) => [x]))`. In 0.20.0 a plain
  predicate had this limit; with `some(...)` both kinds were `unknown[]`, and the call was accepted.
- In a branch that no value reaches, as far as the types say, the value keeps its type (GC-04). So
  `pipe(shape, ifElse(complement(isText), () => '', identity), trim)` is rejected if the guard `isText` has a type for
  its parameter that includes the shape. 0.20.0 rejected it with the value as the last argument only.
- In a function with a type parameter a predicate for `unknown` still gives `unknown`:
  `<T>(x: T) => pipe(x, when(isUnknown, ...))`. As in 0.20.0, and in `guard`.
- For a value of type `any` the predicate says what the value is: `unknown` for one that takes `unknown`. As in 0.20.0.
- A saved function whose predicate takes `any` still takes and gives `any`.
- A predicate from another call with a wrong annotation, `pipe(posts, when(some((n: number) => n > 1), (p) => p))`: the
  error is at the callback `(p) => p` and not at `when`, and names both types, `Post[]` and `readonly number[]`.
- After an error in a call with the value as the last argument, TypeScript goes on with a function as the result. A
  second message can say `(value: unknown) => unknown`. The first one is that of 0.20.0.

## Feature — `guard` and `cond` read a type guard (2026-12-24)

0.19.0 made both sides of `isNil` and `complement(isNil)` known in `when`, `unless` and `ifElse`. `guard` and `cond`
still gave the type of the value everywhere:

```ts
declare const name: string | null;
pipe(name, guard(complement(isNil), 'anon')); // 0.19.0: string | null
declare const post: Post | null;
pipe(post, cond([[isNil, () => 'none'], [() => true, (p) => p.title]])); // 0.19.0: 'p' is possibly 'null'
```

| ID | Requirement | Validation |
|---|---|---|
| GC-01 | `guard` gives what its guard leaves of the value, or the default: `guard(complement(isNil), 'anon')` on a `string \| null` is a `string`. With the value as the last argument, in a pipe, saved in a variable and one argument at a time. The default must still fit the type of the value, and what follows can use the result as it could use the value: an optional property that the default leaves out, and helpers for lists | `guard-cond.type-test.ts` |
| GC-02 | In `cond` the callback of a branch gets what its guard accepts, and every later branch, predicate and callback, gets what the earlier guards leave | same file |
| GC-03 | Both work with `isNil`, `complement(isNil)`, a guard of your own and a predicate that TypeScript reads as one, such as `(v) => v !== null`, and inside a function with a type parameter for `isNil` and its opposite. Exception for `cond`: see the known limits | same file |
| GC-04 | The types are true: each result of a call fits the type that the call has. In a branch that no value reaches, as far as the types say, the value keeps its type and is not `never` | same file; real results compared with their types |
| GC-05 | Every other call keeps the type of 0.19.0: predicates without a type, explicit type arguments, `cond` with a list from a variable, a saved `cond` that is called with values of several types, callbacks with an annotated parameter, a declared result, a callback or predicate that another function makes, such as `map((p) => ...)` or `some((p) => ...)`, `guard` in `compose`, without `strictNullChecks`. Exceptions: see the known limits. A new error is a mistake in the call. The runtime code is unchanged | existing type tests; generated calls and the built JavaScript compared with 0.19.0; `predicates.loose.type-test.ts` |
| GC-06 | Works in the installed package on TS 5.9, 6.0 and 7.0 and through written declaration files | `check-packed-pipe.mjs` with `declarations.type-test.ts` |

Non-goals:

- The result of `cond` keeps `| undefined`, also when the guards name every member of the value. A value from
  outside can be something else than its type says, and the last branch `[() => true, ...]` has no type to go by.
- `takeWhile` and `dropWhile` of arrays do not read a type guard. `takeWhile` does since TW-01.

Known limits, each pinned in `guard-cond.type-test.ts`:

- `complement(isNil)` written inside the list of `cond` is not read: TypeScript looks at such a call only after it
  has given the callbacks their types. The branch gets the whole value, as in 0.19.0. Put `isNil` first, save it,
  `const notNil = complement(isNil)`, or write `(v) => v !== null`. A list that is saved in a variable and starts with
  a generic predicate, such as `isNil`, is rejected if it has the `complement` of a guard that takes only some types
  behind it. 0.19.0 rejected most of these lists too.
- A callback that is passed by name and takes only what its guard leaves is rejected when that guard is a function
  without an annotation: `cond([[(v) => v !== null, trim], ...])`. TypeScript compares `trim` with the list before it
  reads the `(v) => ...`. The same behind such a guard, `[(v) => v === null, ...], [() => true, trim]`. As in 0.19.0, and
  in `when`, `unless` and `ifElse`. Write `(v) => trim(v)`, use a guard with a name, such as `isNil`, or annotate
  the parameter, `(v: string | null) => v !== null`.
- `cond` follows the first sixteen branches. The branches after them share what the sixteenth leaves.
- In a function with a type parameter, a guard of your own does not take anything from the later branches, and
  `guard` gives `T & S` for it.
- In a pipe inside such a function, a default of the type T is rejected, `pipe(x, guard(notNil, d))`, as in 0.19.0.
  Write the value as the last argument, `guard(notNil, d, x)`.
- A list of `cond` that is saved in a variable and starts with `isNil`, or with another predicate that does not say
  its type: the callbacks get the whole value, and a callback that puts it into an object, `(v) => ({ v })`, leaves
  a name `T` in the result. Both as in 0.19.0, where most of these lists were rejected. Annotate the first
  predicate, or write the list in the pipe.
- A saved list whose first predicate takes `unknown` takes `unknown`. In 0.19.0 such a list was sometimes generic
  when its callbacks are generic functions, such as `identity`, depending on the code in front of it.
- A predicate with a parameter of type `any` does not say what the value is. In a pipe the value keeps its type now, in
  `guard` and in `cond`, and a saved `guard(check, 0)` takes a value of any type and gives that type or the default.
  All of these gave `any` in 0.19.0, which hid mistakes behind them. A saved `cond` that starts with such a predicate
  still takes and gives `any`.
- `compose((v) => v.length, guard(check)(fallback))`, with a callback without an annotation in front of a `guard`
  that gets one argument at a time: `v` is `unknown`. Annotate `v`. 0.19.0 took this form and rejected
  `guard(check, fallback)` in the same place.


## Feature — `complement` keeps a type guard (2026-12-24)

0.18.0 made `isNil` a type guard, but its opposite was still a plain predicate. The natural way to drop
missing elements did not help the next step:

```ts
declare const posts: (Post | null)[];
pipe(posts, filter(complement(isNil)), map((post) => post.title)); // 0.18.0: 'post' is possibly 'null'
```

| ID | Requirement | Validation |
|---|---|---|
| CPL-01 | After `filter(complement(isNil))` the elements are not `null` or `undefined`, without an annotation: also in `find`, `partition` and the `filter` of an array, saved in a variable, and in a function with a type parameter | `complement.type-test.ts` |
| CPL-02 | `when`, `unless` and `ifElse` know both sides of `complement(isNil)`, as they do of `isNil`. The same for a guard of your own for a value that is there: `value is NonNullable<T>`, or `value is T` for a `T \| null \| undefined` | same file |
| CPL-03 | The opposite of a guard that names whole members of a union names the other members: `complement(isCircle)` for a `Shape`, or `complement((v) => v === 'draft')` for a union of texts | same file |
| CPL-04 | Where the rest has no type of its own, for example for the admins among all users, `complement` stays a plain predicate; a guard would give `never` on the other side. The same when nothing is left: `posts.filter(complement(isPost))` is still a `Post[]` | same file |
| CPL-05 | Every other call keeps the type of 0.18.0, except for CPL-07: callbacks written in place, also inside of another call such as `complement(some((v) => v.done))`, several arguments, explicit type arguments, generic functions, without `strictNullChecks`. The runtime code is unchanged | existing type tests; generated calls and the built JavaScript compared with 0.18.0; `predicates.loose.type-test.ts` |
| CPL-06 | Works in the installed package on TS 5.9, 6.0 and 7.0 and through written declaration files | `check-packed-pipe.mjs` with `declarations.type-test.ts` |
| CPL-07 | A guard can take more than the value. The result is what the value and the guard have in common: for a `(string \| number)[]` and a guard with the parameter `string \| number \| null`, `filter(complement(isText), values)` is a `number[]`, without a `null` that is not there. For `filter`, `find`, `partition`, `when` and `ifElse` with the value as the last argument, and for the `filter`, `find` and `takeWhile` of a stream, also in a pipe. The same for a guard without `complement`. A parameter that can be left out can still be left out | `complement.type-test.ts` |

Non-goals: `takeWhile`, `dropWhile`, `cond` and `guard` do not read a type guard at all, `isNil` included.
`guard(complement(isNil), 'anon')` on a `string | null` is still `string | null`; `when(isNil, () => 'anon')`
gives `string`. This needs its own decision.

Known limits, each pinned in `complement.type-test.ts`:

- The opposite of a guard for only one of the two is a guard when its parameter has the type of the value:
  `complement((v: Post | null) => v === null)`, or `filter(complement((v) => v === null))` on a known array. A
  guard that takes every value, `<T>(value: T): value is Extract<T, undefined>`, has no type for the rest.
- `complement(complement(isNil))` is a plain predicate.
- In a function with a type parameter, a guard of your own of the form `(value: T | null | undefined) => value is T`
  is not accepted with a callback that uses the value, `pipe(x, when(isDefined, (v) => v.id))`, as in 0.18.0.
  `complement(isNil)` and `value is NonNullable<T>` are.
- CPL-07 has three exceptions. In a function with a type parameter, `<T extends string | number>(xs: T[]) =>
  filter(complement(isText), xs)`, the member that the value cannot have stays in the result. So it does in a pipe,
  where these helpers take the type of the value from the guard, and in a stream of a `string[] | number[]`. All are
  as in 0.18.0 for a guard without `complement`. A guard whose parameter has the type of the value has no such
  member.
- With a guard `(value: T | undefined) => value is T`, a callback in `unless` that uses the `undefined` is not
  accepted in a pipe, as in 0.18.0. `unless(isSet, () => fallback)` is.

## Fix — predicates keep the type of the value (2026-12-23)

Found while checking whether components and request handlers of lithent can be written as
pipelines. The usual early exit loses every type after it:

```ts
declare const post: Post | null;
pipeSideEffect(post, when(isNil, () => SideEffect.of(notFound)), (p) => p.titel); // compiles, p is any
```

`isNil`, `isEmpty`, `isType(...)`, `hasPath(...)` and `equals(value)` take `any`. A helper that
infers its type from the predicate gets `any` from it, and so does every later step: `when`,
`unless`, `ifElse`, `guard`, `cond`, `filter`, `find`, `partition`, `takeWhile` and `dropWhile`.

| ID | Requirement | Validation |
|---|---|---|
| PRED-01 | No predicate of fp-pack turns the value into `any`, in any of these helpers | `predicates.type-test.ts` |
| PRED-02 | `isNil` is a type guard: after `when(isNil, stop)` the next step gets the value without `null` and `undefined`, without an annotation, also after several such steps and when a callback in an async pipe returns a Promise | same file; `SideEffect`, async pipe and default value |
| PRED-03 | `when` and `unless` use what a type guard says about the value that they leave as it is, as `ifElse` already does | same file |
| PRED-04 | The predicates stay usable outside a pipe, also with `any`, `unknown` and values that are never empty | same file; `any` is the risk, see PRED-DC-3 |
| PRED-05 | Calls keep the types of 0.17.4, except where they were `any` or can now be narrower, also in generic functions with a declared result and without `strictNullChecks`. When a callback returns `any`, so does the helper. The runtime code is unchanged | existing type tests unchanged; generated calls and the built JavaScript compared with 0.17.4; `predicates.loose.type-test.ts` |
| PRED-06 | Works in the installed package on TS 5.9, 6.0 and 7.0, also through written declaration files, whose types do not repeat themselves at every step | `check-packed-pipe.mjs`: 6,000 characters for a pipe that uses a helper five to eight times |
| PRED-07 | The same inside a function with a type parameter, and for its callers: `load(item)` has a type that can be used. In all pipes, also with several of these helpers in one pipe, and a callback can do with the value what it can do with a `T` | `predicates.type-test.ts`; `check-packed-pipe.mjs` |
| PRED-08 | A predicate helper as the first step of a saved pipeline can still be called | `predicates.type-test.ts` |

New compile errors are expected in code that used the `any`: a misspelled property, or a value that
can still be `null`. The CHANGELOG lists them.

Non-goals: type guards for `isEmpty`, `isType` and `hasPath` (PRED-DC-2); new helpers for contexts
and parallel steps; the skill's advice for user interfaces. The last two are ideas from the same
check and need their own decision.

Known limits in strict mode, each pinned in `predicates.type-test.ts`:

- As the first step of a saved pipeline, `pipeSideEffect(when(isNil, stop), ...)`, a predicate says
  nothing about the input. The next step gets `{}` after `isNil` and `unknown` after the others. It was
  `any` before. Put a step with a type in front, or annotate the predicate:
  `when((post: Post | null) => post === null, stop)`.
- `when(isNil)(fn)`, one argument at a time, gives `{}` or `unknown` for the same reason. It was `any` before.
- A helper that is saved without a value gives its callbacks no type either:
  `const format = ifElse(isNil, () => '-', (v) => v.toFixed())` does not compile any more. Write the type
  of the function, `const format: (v: number | null) => string = ...`, or annotate the predicate.
- Outside of the helpers `isNil` narrows too. A value that cannot be `null` for TypeScript is `never` inside
  `if (isNil(value))`.
- Inside a function with a type parameter, `<T extends Item>(x: T | null) => pipe(x, ...)`, a type guard that
  you write in place, `(v): v is null => ...`, is not accepted. This is the same in 0.17.4.
- In such a function `pipe`, the synchronous one, with a step that returns `R | Promise<R>` and another step
  after it is not an `R` when it is awaited: `async <R>(step: (id: number) => R | Promise<R>): Promise<R> =>
  pipe(1, step, (v) => v)`. This is new. Use `pipeAsync`.
- In such a function a generic guard of your own, `<V>(value: V) => value is ...`, does not accept a
  callback that returns the value in something else: `pipe(x, unless(isMissing, (v) => [v]), ...)`. This is
  new. `isNil` is accepted. Annotate the parameter, `(v: T | null) => [v]`.
- A guard of your own of the form `<T>(value: T | null | undefined) => value is T`: a value whose type is
  only `null` is not accepted. (That it gave the last callback of a saved `ifElse` the whole value is fixed
  with CPL-02.)

- A callback that is itself `any` says nothing about the result, which then has the type of the value. This
  is the rule of 0.17.4 for a predicate of your own.

Known limits with `strictFunctionTypes: false`, which `strict: false` includes. Not pinned: the packed
check compiles one file in this mode, and it holds only calls that must work.

- A helper that is saved without a value does not take its type from the callback:
  `when(() => true, (v: Post) => v)` takes and returns `unknown`, and `ifElse(isEmpty, (v: Post) => v, (v) => [v])`
  does not compile. TypeScript then accepts the callback for an `unknown` value. Write the type of the
  function.
- A callback that does not fit the value was accepted here because of the `any`, and is reported now, as
  0.17.4 reports it in strict mode. This includes a function with overloads, of which TypeScript reads
  only the last one. Write `(v) => fn(v)`.

Known limits without `strictNullChecks`, in a function with a type parameter. Not pinned for the same reason:

- A value that is a function, `<T extends (n: number) => string>(x: T | null)`, cannot be called after a helper
  in a pipe. Without `null` in its type the pipe takes it for its first step. Use the helper with the value.
- A pipe inside the step after two or more helpers does not know its value. Annotate it: `(v: T) => pipe(v, ...)`.

## Checks on pull requests (2026-12-24)

Nothing ran on a pull request: the release gate ran on a developer's machine, and on GitHub only when a
release was started. The owner asked for automatic checks with the pull request of the PRED work.

| ID | Requirement | Validation |
|---|---|---|
| CI-01 | Every pull request to any branch and every push to main runs the same gate as a release, `pnpm release:check` | first run on the pull request |
| CI-02 | The packed package is checked with every TypeScript version it supports: 5.9, 6.0 and 7.0 | log of the same run |
| CI-03 | The checks publish nothing, need no secret and cannot write to the repository, also for a pull request from a fork | trigger and permission review; workflow lint |

Scope: `.github/workflows/check.yml` only. Making the check required to merge is a setting of the repository
and the owner's decision.

## Fix — declaration files of libraries (2026-12-23)

Found while testing 0.17.3: a library that exports a generic function around a pipe cannot be
built with `declaration: true`.

| ID | Requirement | Validation |
|---|---|---|
| DECL-01 | A project with `declaration: true` can export generic functions and saved helpers that use fp-pack, without an annotation, on TS 5.9, 6.0 and 7.0 and with Bundler, Node16 and NodeNext | `declarations.type-test.ts` in `check-packed-pipe.mjs` |
| DECL-02 | A call through the written declaration file has the type that a call to the source has; no part of it is cut to `any` | `declarations.use.type-test.ts`, compiled with both in `check-packed-pipe.mjs` |
| DECL-03 | A type that a module exports later cannot be forgotten | `publicTypes.test.ts` |
| DECL-04 | Calls keep the result types of 0.17.3, except the ones in the CHANGELOG; the runtime files are unchanged | type tests; generated calls and `dist` compared with 0.17.3 |
| DECL-05 | A written type is short enough to read quickly: no export takes 20,000 characters, except an object that holds whole pipes | `check-packed-pipe.mjs` |

TS 5.4 is not part of the packed check, which stops there at eight older type tests. The files
of DECL-01 and DECL-02 were compiled with it by hand on 2026-12-23 and pass.

An exported `pipeAsyncSideEffect` and an object holding both side-effect pipes must emit compact declarations using the exported pipe types (DECL-05).

## Active feature — agent check with Claude (2026-12-23)

Owner decision: there are no API keys and no budget for the comparison below, so it is on hold.
In its place, Claude agents write six small workflows with fp-pack and its skill. This checks two
of the three success criteria of [issue #9](https://github.com/superlucky84/fp-pack/issues/9).

| ID | Requirement | Validation |
|---|---|---|
| CHECK-01 | It shows whether agents choose the pipe that the decision table names | type-aware check of every pipe call in the answers |
| CHECK-02 | It shows whether an answer with type errors is right after one round of compiler output | the output of `tsc` for a file that does not compile, with and without the skill |
| CHECK-03 | It shows failures that an answer hides or lets escape, also when it compiles | injected failures |
| CHECK-04 | The grader is right before a model is asked | reference solutions pass; planted mistakes are found |
| CHECK-05 | Every answer is saved and can be graded again without a model | `npm run grade` |
| CHECK-06 | What the answers get wrong leads to a change in the skill or the messages, or to a note why not | report |

Not claimed: that fp-pack is better than another style. One company's models, one style and
24 answers cannot show that, and nothing in the README or on the website refers to it.

## Feature on hold — agent benchmark (2026-12-23): designed, needs API keys

Part 4 of [issue #9](https://github.com/superlucky84/fp-pack/issues/9): a small benchmark that
anyone can repeat. Coding models write the same workflows with `try/catch`, neverthrow, Effect
and fp-pack, and a program grades the code. Documents: this section and the sections with the
same title in DESIGN, IMPLEMENT and MANUAL_TEST_CHECKLIST. Code: `research/agent-benchmark/`.

Requested in the issue:

| ID | Requirement | Validation |
|---|---|---|
| BENCH-01 | Four styles, realistic workflows with several async steps, current coding models from more than one company | run manifest |
| BENCH-02 | Share of first answers that pass the type check and the tests | grader, BENCH-T1 |
| BENCH-03 | Share of failures that the code hides or lets escape | fault injection, BENCH-T2 |
| BENCH-04 | Tokens used, and lines a person has to review | API usage; formatted source |
| BENCH-05 | Share of failed type checks that are repaired after one round of compiler output | second turn, BENCH-T3 |
| BENCH-06 | For fp-pack: share of answers that use the pipe the decision table names, without mixing variants | static check, BENCH-T4 |

Proposed, so that the result can be trusted:

| ID | Requirement | Validation |
|---|---|---|
| BENCH-07 | Every style gets the same task text, the same services and the same tests; only the paragraph about the style differs | prompt snapshot test |
| BENCH-08 | Tasks, prompts, metrics and exclusion rules are committed before the first paid full run. A later change is a new version, never a mix with old results | git history; version in the manifest |
| BENCH-09 | Every raw answer is saved. Anyone can grade it again without an API key and gets the same table | `npm run grade` on a clean clone |
| BENCH-10 | No paid request without the owner's explicit yes. The runner prints an estimate first and stops at a spending limit | dry run; limit test |
| BENCH-11 | Differences are reported with their uncertainty, and a difference inside it is not called a win | report test |

Non-goals: ranking the models; measuring large codebases, speed of development or agents that
use tools over many turns; a permanent CI job.

Constraint: the result may show no advantage for fp-pack, or a disadvantage. That is a valid
outcome of this work.

## Active feature — error pipeline comparison (2026-12-22)

Part 3 of [issue #9](https://github.com/superlucky84/fp-pack/issues/9): the README and the
home page open with a real workflow and its typed failures, next to three alternatives.

| ID | Requirement | Validation |
|---|---|---|
| CMP-01 | One workflow (validate, stock, payment, receipt) in `try/catch`, neverthrow, Effect and fp-pack, each in the style of its own documentation, with the same replies, the same service calls and the same behavior on an unexpected exception | `examples/order-workflow`: `npm test` |
| CMP-02 | Every statement in the comparison table can be reproduced, and the page says where the others are the better choice | `npm run measure`; review |
| CMP-03 | README and home page (EN/KO) show the tested files unchanged | README compared in `check-packed-pipe.mjs`; the docs import the files |
| CMP-04 | A reader learns that one function is enough to start, also when its callers expect exceptions | `throwing.ts` and its test |
| CMP-05 | The library and its workspace do not depend on neverthrow or Effect | `pnpm-lock.yaml` unchanged |

Scope: README, home page and the example folder. The library is unchanged.

## Active release — 0.22.0 (2026-12-25)

Owner decision: release the type guards in `takeWhile` of arrays as a minor version, because a narrower array can stop
code from compiling. The README gets upgrade notes.

| ID | Requirement | Validation |
|---|---|---|
| REL-16 | Version 0.22.0 in package.json and CHANGELOG, and upgrade notes in the README; the JavaScript files in the package are those of 0.21.0 | release:check, which compiles the README example; comparison of the two packages |

## Release — 0.21.0 (2026-12-25)

Owner decision: release the predicates from other calls in `when`, `unless` and `ifElse` as a minor version, because a
value that was `any` has its type now and mistakes behind it show up. The README gets upgrade notes.

| ID | Requirement | Validation |
|---|---|---|
| REL-15 | Version 0.21.0 in package.json and CHANGELOG, and upgrade notes in the README; the JavaScript files in the package are those of 0.20.0 | release:check, which compiles the README example; comparison of the two packages |

## Release — 0.20.0 (2026-12-25)

Owner decision: release the type guards in `guard` and `cond` as a minor version, because a narrower type can stop
code from compiling. The README gets upgrade notes.

| ID | Requirement | Validation |
|---|---|---|
| REL-14 | Version 0.20.0 in package.json and CHANGELOG, and upgrade notes in the README; the JavaScript files in the package are those of 0.19.0 | release:check, which compiles the README example; comparison of the two packages |

## Release — 0.19.0 (2026-12-24)

Owner decision: release the type guard of `complement` as a minor version, because a narrower type can stop code
from compiling. The README gets upgrade notes.

| ID | Requirement | Validation |
|---|---|---|
| REL-13 | Version 0.19.0 in package.json and CHANGELOG, and upgrade notes in the README; the JavaScript files in the package are those of 0.18.0 | release:check, which compiles the README example; comparison of the two packages |

## Release — 0.18.0 (2026-12-24)

Owner decision: release the predicate types as a minor version, because code that relied on the `any` can stop
compiling. The README gets upgrade notes.

| ID | Requirement | Validation |
|---|---|---|
| REL-12 | Version 0.18.0 in package.json and CHANGELOG, and upgrade notes in the README; the JavaScript files in the package are those of 0.17.4 | release:check, which compiles the README example; comparison of the two packages |

## Release — 0.17.4 (2026-12-23)

Owner decision: release the declaration fix on its own, because libraries that export generic
functions around a pipe cannot be built since 0.17.0.

| ID | Requirement | Validation |
|---|---|---|
| REL-11 | Version 0.17.4 in package.json and CHANGELOG; the JavaScript files in the package are those of 0.17.3 | release:check; comparison of the two packages |

## Release — 0.17.3 (2026-12-23)

Owner decision: bring the corrected skill and the new README to npm before any work on the
error messages.

| ID | Requirement | Validation |
|---|---|---|
| REL-10 | Version 0.17.3 in package.json and CHANGELOG; code and types in the package are those of 0.17.2 | release:check; comparison of the two packages |

## Release — 0.17.2 (2026-12-22)

Owner decision: fix the failure types of saved pipelines before the README promises that
the result type lists every failure.

| ID | Requirement | Validation |
|---|---|---|
| NEST-01 | A saved pipeline used as a step, as a callback or in `ReturnType` has its exact failures, and none when it cannot fail | `savedPipeline.type-test.ts`, also in the packed check |
| NEST-02 | A `SideEffect` given as the input is passed on with its type, also in a generic function and with a step that takes `unknown`; no failure is dropped silently | same file |
| NEST-03 | Existing calls and annotations compile as before, except the one in the CHANGELOG; the runtime files are unchanged | type tests; comparison with 0.17.1 |
| REL-09 | Version 0.17.2 in package.json and CHANGELOG | release:check |

Scope: the types of saved pipelines. Merging and starting the npm release are the owner's
actions.

## Active release — 0.17.1 (2026-12-22)

Owner decision: fix the types for Node module resolution before the README comparison
invites backend projects to try the library.

| ID | Requirement | Validation |
|---|---|---|
| NODE-01 | Every public name has its real type with `moduleResolution` Bundler, Node16 and NodeNext, in ES modules and in CommonJS files | `check-packed-pipe.mjs` compiles the consumer in each setting with library checks on |
| NODE-02 | The runtime files, the exported names and "go to definition" into the shipped source stay as they were | packed ESM and CommonJS runtime; comparison with 0.17.0 |
| REL-08 | Version 0.17.1 in package.json and CHANGELOG | release:check |

Scope: the published declarations and `exports`. Merging and starting the npm release are
the owner's actions.

## Active release — 0.17.0 (2026-12-22)

Owner decision: PR 10 (golden path and pipe diagnostics) is released as 0.17.0. It is a
minor version because it adds compile errors.

| ID | Requirement | Validation |
|---|---|---|
| REL-07 | Version 0.17.0 in package.json, CHANGELOG and README upgrade notes; the packed skills and guides carry it; nothing shipped says unreleased | grep; release:check |

Scope: version and release notes. Merging and starting the npm release are the owner's
actions.

## Active feature — golden path (2026-12-22)

Part 1 of [issue #9](https://github.com/superlucky84/fp-pack/issues/9): one rule for
choosing a pipe, so agents do not mix variants. The guidance said "`pipe`/`pipeAsync` for
99% of cases, SideEffect pipes only when needed", which left that judgement to the reader.

| ID | Requirement | Validation |
|---|---|---|
| GP-01 | One decision table covers every pipeline and its rows exclude each other: any async step → `pipeAsyncSideEffect`; all sync, one can fail → `pipeSideEffect`; all sync, none can fail → `pipe` | same table in SKILL.md, `reference/composition.md`, README and `fp-pack-full.md`, checked by `check-packed-pipe.mjs`; docs pages share `PipeDecisionTable` |
| GP-02 | Skills, agent add-on, README, `fp-pack-full.md` and docs pages (EN/KO) contain no other rule. `pipeAsync` is documented only for passing a `SideEffect` on as a value | text search; add-on page equal to the add-on, checked by `check-packed-pipe.mjs` |
| GP-03 | One complete example with a sync failure, an async failure and the boundary compiles on TS 5.9, 6.0 and 7.0 and behaves as its comments say | packed consumer; example executed |
| GP-04 | The diagnostics name the pipe the table names: a Promise in a sync pipe says `Use pipeAsyncSideEffect` | `pipeDiagnostics.test.ts` |

Scope: docs, skills and the text of one diagnostic. Runtime behavior is unchanged.

## Active feature — pipe diagnostics (2026-12-22)

Part 2 of [issue #9](https://github.com/superlucky84/fp-pack/issues/9): an AI agent or a
person must be able to repair a pipeline from the `tsc` output alone. On 0.16.0 the
error of 71 broken pipelines started at the failing step in 3 cases.

| ID | Requirement | Validation |
|---|---|---|
| AX-01 | In all four pipes and `pipeWithDeps`, value-first and function-first, one broken connection gives one error that starts at the first step that does not accept its input | `pipeDiagnostics.test.ts` |
| AX-02 | The message names the received and the accepted type | `pipeDiagnostics.test.ts` |
| AX-03 | When the cause is the wrong pipe, a Promise input or a step with several required arguments, the message says the direct fix | `pipeDiagnostics.test.ts` |
| AX-04 | The async pipes reject a Promise input, which they do not await | `pipeDiagnostics.test.ts`; runtime check |
| AX-05 | Everything that compiled keeps compiling with the same types, also with `any`, `unknown` and union steps. Exceptions: AX-04, AX-07 and AX-09 | existing type tests; `pipe.untyped-steps.type-test.ts`; random calls and docs examples compared with main |
| AX-06 | TS 5.9, 6.0 and 7.0 behave the same; type instantiations grow by less than 20% | packed consumer; `tsc --extendedDiagnostics` |
| AX-07 | A saved pipeline rejects an array helper after a stream step, which returns an iterator | `pipeDiagnostics.test.ts`; runtime check |
| AX-08 | `runPipeResult` on the Promise of an async pipeline returns a Promise of what `runPipeResult(await promise)` returns, in types and at runtime; sync results are unchanged | `sideEffect.test.ts`; `pipeResult.type-test.ts` |
| AX-09 | `isSideEffect` and `matchSideEffect` reject a Promise that can resolve to a `SideEffect` and say to await it; `unknown`, `any`, generic callers and other Promises are accepted as before | `pipeDiagnostics.test.ts`; `pipeResult.type-test.ts` |
| AX-10 | When the input is a type parameter, the first step is checked against its constraint in all four pipes and `pipeWithDeps`: steps that fit compile with exact types, others are errors | `pipe.soundness.type-test.ts`; random generic calls |
| AX-11 | Doing what a message says leads to a call that does not fail for the same step again | `pipeDiagnostics.test.ts` |

Out of scope, still silent: `matchSideEffect` or `runPipeResult` called as a pipeline
step, and a pipeline result that nobody reads.

Scope: type declarations, tests and docs. The only runtime change is AX-08, approved by
the owner on 2026-12-22.

## Active revision — pre-release review fixes (2026-11-07)

Before releasing 0.16.0, every TypeScript example in the docs site, README, skills
and AI guides (1,835) was compiled on main and on this branch. It found one
library regression and docs that did not follow 0.16.0 contracts.

| ID | Requirement | Validation |
|---|---|---|
| RF-03 | In pipes, `ifElse`/`when`/`unless` with plain boolean predicates and unannotated callbacks give each callback the input type (never `never`) and compile as on main. Type-guard narrowing and staged inference from IU-09 stay | case matrix on main and branch; new type regressions; existing type tests |
| RF-04 | Docs examples follow 0.16.0: no output generics on `path`, async stream callbacks get an async source, saved stream pipelines have a known input | example corpus: nothing that compiled on main fails now |
| RF-05 | CHANGELOG and README upgrade notes name the saved stream pipeline change and its value-first or typed-wrapper replacement | docs review |

| RF-06 | Inline generic callbacks such as `tap(...)` in `when`/`unless`/`ifElse` with an unannotated predicate keep the input type as on 0.15 | 0.15 vs 0.16 probes; type regressions |
| RF-07 | A saved stream pipeline that starts with a stream step keeps its element types (0.15: `Promise<number[]>`), without losing 0.16's sync/async inference for value-first pipelines; if TypeScript cannot express both, docs and migration notes say so | 0.15 examples compiled on 0.15 and 0.16: variable type comparison |

| RF-08 | Saved stream steps and pipelines exported from user code emit declarations (no TS2742 from unexported helper types) | packed consumer declaration emit on TS 5.9/6.0/7.0 |

Scope: type declarations and docs only; runtime behavior is unchanged.

## Active release — 0.16.0 (2026-11-07)

Branch `ccr-80cfc3e1-vwp61m` (`5ba6b88`) carries the IU, CN, PG and RF work. The
user asked for the version bump, a PR to main, and an npm release that runs only
when started by hand from main, never on merge.

| ID | Requirement | Validation |
|---|---|---|
| REL-01 | Version 0.16.0 in package.json, CHANGELOG, README upgrade notes and shipped guides; nothing shipped says unreleased or points at a feature branch | grep, release:check |
| REL-02 | A GitHub Actions workflow publishes to npm only on manual dispatch from main; pushes and merges never publish | workflow lint, trigger review |
| REL-03 | It publishes only when package.json holds a stable version newer than npm's; an already published version ends without publishing; a lower version or prerelease fails | version check run against the registry with each case |
| REL-04 | It runs the repository's `release:check` first, offers a dry run, and tags `fp-pack@<version>` after a real publish | workflow review; first dry run on GitHub |
| REL-05 | Public docs drop the private demo host address, hosting identifiers and local log paths | grep |
| REL-06 | Like lithent, merging docs or library source changes into main deploys the docs site to gh-pages; a manual run from main redeploys | workflow lint; local rehearsal of the replace step on a gh-pages checkout |

Scope: npm publishing stays manual; the docs deploy on merge (REL-06). No
dependency changes. Merging and the first real publish are the owner's actions.

## Active revision — combined-branch review fixes (2026-10-23)

Branch `ccr-80cfc3e1-vwp61m` fast-forwards `feat/inference-usability`,
`feat/curry-n` and `feat/inference-playground` (`2958e5d`) for one review against
`main`. Findings were checked against the IU/CN/PG intent recorded in these
documents and the ctxbin handoffs. Intended and documented, so unchanged: sync
accumulators reject Promise values (IU-DC-2), zip closes both inputs (IU-07),
required `prop` reads omit undefined (IU-DC-4). Two findings need changes:

| ID | Requirement | Validation |
|---|---|---|
| RF-01 | Async `zip`/`zipWith` report an input rejection immediately, even while the other input's read is pending; that input still closes once its read settles. IU-07 early-termination cleanup is unchanged | regressions that time out before the fix; existing cleanup tests |
| RF-02 | `compose` docs and CHANGELOG match IU-DC-5: no unchecked array catch-all; dynamic lists use a tuple or an explicit fold | docs signature, migration entry, compiler probe of the alternatives |

Scope: no public type, dependency or version change; no merge or publication.

## Active feature — interactive playground (2026-10-23)

Branch `feat/inference-playground`, based on curryN `3e46200`. The user wants
an enjoyable, varied hands-on way to validate the inference improvements and new
API. These PG-* contracts use the canonical root four-document set.

| ID | Requirement | Validation |
|---|---|---|
| PG-01 | Discoverable EN/KO full-width playground inside the existing docs | routes, sidebar, search and site build |
| PG-02 | Six labs cover curryN defaults/optional/rest/zero/reuse, readonly order pipelines, evolve/mergeDeep/optional paths, sync/async lazy streams and iterator cleanup, control/effect short-circuiting, and editable inference examples | runtime scenarios and browser interaction |
| PG-03 | Controls, curated presets and random challenges change real library execution; show input, pipeline stages, output and expected checks | independent expected-value regression suite |
| PG-04 | Editable TypeScript uses a real browser worker compiler with this checkout's source signatures; show inferred variable types and diagnostics, including intentionally invalid cases | positive/negative compiler fixtures and worker smoke |
| PG-05 | Busy/error states, stale async result protection, reset, repeatable checks and accessible mobile controls work | hardening and browser checks |
| PG-06 | Provide a ready-to-open private demo URL and preserve source in a new GitHub branch; save/read back ctxbin handoff | deployment, remote head and context readback |

Scope: demo/docs only; no library behavior, dependencies or versions change.
Compiler editing validates types only; runtime panels execute the selected form
controls, and the UI makes that distinction explicit. No backend or external API
is needed. Every runtime preset must have an independent expected result. Hosted
artifact is built from the same checkout, retaining the docs' existing base path
for GitHub Pages while the private demo uses a root-relative build.

## Active feature — curryN (2026-10-23)

Branch `feat/curry-n`, based on `6727836` from `feat/inference-usability`.
The user requested explicit-arity currying for default, optional and rest
parameters while preserving inference. The canonical root documents remain in
use; the completed IU-* revision below remains the feature's baseline.

| ID | Requirement | Validation |
|---|---|---|
| CN-01 | Export `curryN(arity, fn)` and its reusable result type; infer parameters/results from fn | source and installed declarations |
| CN-02 | Execute once the total supplied count reaches arity; support grouped, empty and reusable partial calls | runtime and exact type regressions |
| CN-03 | Defaults, optional parameters, required prefixes plus rest, and explicit undefined follow JavaScript function calls | paired runtime/type examples |
| CN-04 | Zero arity returns a callable and invokes only when called | execution counter and zero-arity types |
| CN-05 | Reject incompatible argument values, omitted required parameters at completion, invalid counts and finite-parameter overflow | negative type/runtime cases |
| CN-06 | Retain callback contextual types, Promise/literal results and compatibility with all four pipe modes | inference corpus without corrective casts |
| CN-07 | Existing curry and its public types retain their behavior | existing tests and unchanged implementation |
| CN-08 | Ship coherent EN/KO docs, navigation, README, guidance and package checks; update ctxbin handoff after push | docs/build/compiler matrix and readback |

Execution policy: arity is a nonnegative integer literal in 0–32. It is a minimum
execution threshold: extra arguments in the completing call are forwarded if
valid for the original remaining signature. Supplying undefined counts as one
argument. Empty calls retain the partial stage while a positive count remains.
The static count must permit a valid original function call; a required parameter
cannot be skipped by choosing a smaller count. Runtime count validation also
protects JavaScript callers. No placeholder arguments or inferred end-of-rest
marker is introduced. Standalone/bound functions are supported; explicit this
contracts must be bound before currying.

Known boundaries: arbitrary generic function relationships are limited by
Parameters/ReturnType extraction. For an unbounded argument spread that might
not reach the threshold, preserve an unknown result rather than inventing a
completed return type. Literal tuples retain exact stages. No dependencies,
version change, main merge or publication are part of this feature.

## Active revision — 2026-10-22

Branch: `feat/inference-usability`; baseline: `b9a92e0` (0.15.0).
Canonical documents remain at the package root because this change crosses object,
array, nullable, control, composition and stream APIs. The earlier pipe revision
below is historical where this revision supersedes it. Workflow: the user-requested
ctxbin `doc-driven-designer-v1` skill and agent rule (loaded 2026-10-22).

**User goal:** when an input type is known, ordinary pipelines preserve exact
intermediate and result types without extra generics, casts or callback annotations.
Valid programs must infer usefully; invalid programs must fail instead of escaping
through `any`, `unknown` or `never`.

| ID | Requirement | Validation |
|---|---|---|
| IU-01 | `evolve` infers transformer inputs and transformed property outputs; shallow/deep merge reflect runtime overwrite order | object inference and runtime regressions |
| IU-02 | Required/optional properties work equally in direct and curried `prop`/`pick`/`omit`; required reads do not invent undefined | object inference tests |
| IU-03 | Path reads/writes and deep array flattening derive outputs from inputs; unconstrained output generics cannot fabricate types | positive and negative path/flatten tests |
| IU-04 | Empty-array, object and null defaults retain the actual nullable input type | getOrElse pipeline regressions |
| IU-05 | Nonmutating array APIs accept readonly inputs; predicates preserve narrowing where valid | readonly and guard regression matrix |
| IU-06 | Saved/inline curried stream steps retain generics and support their declared input modes | stream type tests and runtime tests |
| IU-07 | Stream declarations match execution for sync/async callbacks; Promise predicates never silently count as true; strings are iterables | rejected invalid calls, async-source execution and cleanup tests |
| IU-08 | compose rejects incompatible connections; single generic pipe steps preserve relationships where TypeScript permits | composition regressions |
| IU-09 | Curried branch results are inferred at the call supplying them; curry's supported argument groupings match execution | control/curry positive and negative tests |
| IU-10 | matchSideEffect preserves the effect type at the handling boundary | effect inference tests |
| IU-11 | New positive usability cases contain no corrective casts/callback annotations; check callback types as well as outputs | new usability corpus and packed consumer |
| IU-12 | Existing runtime behavior stays compatible except documented correctness fixes; source, declarations, ESM/CJS and docs agree | baseline, hardening and integration gates |

Constraints: no dependencies, no publication or main merge, preserve the four pipe
modes and generated 32-step boundary, preserve current compiler support. Do not
replace missing inference with unchecked catch-alls. Input model declarations and
external API contracts are legitimate context, not corrective hints.

Explicit boundaries: arbitrary generic function transformations and fully untyped
function-first callbacks cannot always be inferred by TypeScript. We improve
verified cases and document remaining boundaries, rather than promise universal
inference. Existing explicit legacy path result arguments will be evaluated for
compatibility, but must not provide an unchecked escape through inferred APIs.

Migration: tighter utility contracts may expose invalid callers; document the
changes under an unreleased changelog entry. Async stream computations use the
existing `toAsync` input boundary (see IU-DC-2), not a new wrapper or type hint.

Hardening scope: optional transformation tables retain the original value when
their transformer is absent; deep merge includes enumerable symbol keys. Stream
callback constraints distinguish raw sync Promise elements from resolved async
elements, and accumulator initial values are synchronous values.

## Historical requirements — Pipe Soundness & Variant Consolidation

Status: **Inference-first hardening and 0.15.0 publication preparation validated locally**
Owner: superlucky84
Related: [Issue #5](https://github.com/superlucky84/fp-pack/issues/5), `DESIGN.md` § Pipe Soundness Revision, `IMPLEMENT.md`, `MANUAL_TEST_CHECKLIST.md`
Supersedes: `next.md` (targeted-validation idea; its findings are folded in here)

## 1. Background

Issue #5 reported that `pipeSideEffectStrict(1, fn1, fn2)` (with `fn1: (id: number) => number` and `fn2: (s: string) => string`) compiles. The v0.12.1/v0.13.0 response added `pipeStrict` / `pipeAsyncStrict` and documented the gap as a fundamental TypeScript limitation (`DESIGN.md` § Design Trade-offs and § Completeness Statement).

Research on 2026-10-01 against TypeScript 5.9.3, 6.0.3, and 7.0.2 showed:

- **TS 7 does not change type inference.** TS 7.0 claims type-checking parity with 6.0. The only type-level change is Unicode handling in template literal types. TS 6.0's change (`this`-less methods no longer count as context-sensitive) does not affect arrow-function pipe steps. All baseline probes gave identical results on 5.9, 6.0, and 7.0.
- **The mismatch leak is not an inference limitation. It comes from the overload set.** When the typed overloads correctly reject a mismatched call, resolution falls through to the variadic fallback overloads:
  - The data-first fallback (`...funcs: PipeCheckWithInput<A, Fns>`) wraps `Fns` in a conditional type. Inference fails, so the call resolves to `never` instead of an error.
  - The untyped catch-all (`(...funcs: Array<UnaryFn<any, any>>) => (input: any) => any`) accepts any function-first chain.
- A second, independent bug: `pipe({ a: 1, b: 2 }, (o: { a: number }) => o.a)` returns `never` (it should be `number`). The cause: `A` gets inferred from the first step's parameter, which triggers an excess-property failure.

## 2. Goals

- G1. The default `pipe`, `pipeAsync`, `pipeSideEffect`, and `pipeAsyncSideEffect` reject every step-to-step type mismatch at compile time, with no silent `never` or `any` results.
- G2. Keep the current inference DX: inline lambdas, inline→predefined, predefined→inline, curried generic utilities (`map`, `filter`, `prop`, `sortBy`, `zip`, …), `from()`, and zero-arg-first pipelines.
- G3. Reduce the public pipe surface. `pipeStrict` and `pipeAsyncStrict` become redundant once G1 holds.
- G4. Support TypeScript 5.9, 6.0, and 7.0 with identical behavior.
- G5. Inference is a primary product requirement: users and AI should compose ordinary pipelines without adding assertions or repeated parameter/return annotations. Accepting a valid call as accidental `any` / `never`, or requiring hints for an already inferable case, is not success. Every safety regression must have a paired positive inference check.

## 3. Non-Goals

- NG1. Changing runtime behavior of any pipe (runtime code is untouched apart from brand properties).
- NG2. Absorbing the SideEffect pipes into `pipe` / `pipeAsync` (the 2-pipe model, DC-2 Option C). **Rejected**: it conflicts with the explicit early-exit / handle-at-the-boundary philosophy (see DESIGN DC-2).
- NG3. Changing `pipeWithDeps` runtime semantics. Its inference and argument validation are in scope; default and deprecated variants must provide equivalent guarantees.
- NG4. Raising the minimum TypeScript version.

## 4. Functional Requirements

| ID | Requirement | Verified by |
|----|-------------|-------------|
| FR-1 | `pipe(1, numId, strId)` is a compile error (issue #5 shape) | probe P1, `MT-1` |
| FR-2 | `pipe(1, numId, (s: string) => …)` is a compile error | probe P2 |
| FR-3 | Function-first `pipe(numId, strId)` is a compile error | probe P3 |
| FR-4 | A union input flowing into a narrower first step is an error (`number \| string` → `(n: number) => …`) | probe P8 |
| FR-5 | 11+ step pipelines are still supported and mismatches inside them are errors | probe P12, existing `purePipeEleven*` tests |
| FR-6 | A subtype input into a supertype-param step type-checks and keeps the result type | probe P7 |
| FR-7 | Inline / mixed / curried-generic inference unchanged | probes P4–P6, P9–P11, all existing `*.type-test.ts` |
| FR-8 | Mismatch errors name the `PipeError<From, To>` pair for data-first calls | `MT-2` |
| FR-9 | `pipeWithDeps(variant)` resolves to the correct mode for every variant | `pipeWithDeps.type-test.ts` |
| FR-10 | Same results under TS 5.9 / 6.0 / 7.0 | CI matrix (IMPLEMENT Phase 5) |
| FR-11 | Inline lambdas inside generic helpers infer in **both** call styles (`pipe(double, tap((x) => …))`, `pipe(zip(a, b), filter(([e]) => …))`) | `pipe.soundness.type-test.ts` |
| FR-12 | An `any` input is treated as data, never as a function-first step | `pipe.soundness.type-test.ts` |
| FR-13 | Long pipelines retain contextual types; a fallback must never manufacture `any` for an unannotated callback | long-chain positive/negative type tests |
| FR-14 | `pipeWithDeps` infers value flow and dependency intersections, and rejects mismatches for all four modes and their aliases, including `from()` | wrapper inference and mismatch type tests |
| FR-15 | Optional/default first parameters remain optional, including long chains | entry-shape type tests and runtime checks |
| FR-16 | Valid inference tests assert concrete result and intermediate types without corrective casts; error cases alone are insufficient | inference regression corpus |
| FR-17 | Version, README, EN/KO site and packaged guidance describe 0.15.0 consistently, including migration and inference limits | documentation review and builds |
| FR-18 | After merging and installing dependencies, `npm publish` automatically validates and builds the release; main and stream package exports work with ESM and CommonJS | publish dry run and installed-tarball smoke checks |

Explicit `any`, unchecked assertions, and TypeScript's own structural assignability rules are outside a universal soundness guarantee. Any practical contextual-inference boundary must be documented and must fail safely beyond it.

## 5. Constraints

- C1. No new minimum-version requirement from `NoInfer`: the current core and wrapper signatures do not use it. This follow-up validates TS 5.9.3 / 6.0.3 / 7.0.2; the historical oldest-consumer release check remains tracked separately.
- C2. Pre-1.0 semver: tightening types is released as a **minor** version (0.15.0) with a migration note.
- C3. Keep comparable-corpus type instantiations within the implementation plan's 20% budget. TS 5.9 measurement: `a00dcd7` = 126,084; follow-up with the existing corpus = 144,800 (+14.8%). Including the new inference/boundary regressions = 232,065. Compare equivalent test corpora when evaluating implementation cost.

## 6. Compatibility / Migration Concerns

- Code that previously compiled to `never` or `(input: any) => any` because of a mismatch will now error. This is intended, but the release notes must call it out.
- Code that previously relied on `A` being inferred from the first step's parameter (rather than the input) may see a different `A`. No existing test depends on this.
- Function-first pipelines whose first step is generic (`pipe(uniq, …)`, `pipe(pick([...]), …)`) now report errors instead of becoming `(input: any) => any`. Fix with data-first, a typed wrapper or `pipeHint` (CHANGELOG migration, DESIGN DC-7).
- All four `*Strict` imports must keep working (deprecated aliases, DC-1).
- `pipeSideEffect*` result types become narrower: `T | SideEffect<any>` turns into `T | SideEffect<E>`, or plain `T` when no step can produce an effect. Every new type is assignable to the old one (guarded by the `…ExpectedLegacy` assertions). Code that relied on `runPipeResult(...)` being `any` will now see the precise union.

## 7. Assumptions

- A1. The existing type-test corpus (`src/**/*.type-test.ts`) is representative of real usage. Phase 4 adds a docs/demo corpus check to reduce this risk.
- A2. TS 7.x minor releases keep 6.0 parity for inference.
