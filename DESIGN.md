# fp-pack Design Document

## 0.24.0 inference

- Infer an array as a whole before indexing it with `A[number]`. When a saved mapper has no array context,
  leave inference to the element-based overload so TypeScript can lift the callback's type parameters.
  Keep the existing wide guard overloads before the boolean fallback in `filter`.
- A nullable input is distinct from the default first-step marker. Only synchronous steps distribute the
  identity type over unions. The other pipe families retain their own await and effect handling.
- PredicateContext checks for a concrete `any` after reading the predicate. A generic input keeps its type.
  The additional mapped type in `evolve` supplies field context without contributing inference candidates.
- A short overload for inline `complement(isNil)` in `cond` widens declared literal returns on longer lists.
  Keep the shared list signature and recommend a saved guard until those cases can coexist.

## 0.23.0 guard inference

- A saved `when` with a plain predicate on `any` falls through to the callback annotation overload. In `cond`
  the first predicate supplies `unknown` so later handlers cannot silently acquire `any`. The overloads
  that receive a value or contextual input still use that input (#31).
- For array guards, the type of the predicate parameter and the type of the input array are inferred separately.
  The parameter `readonly T[] & A` keeps contextual typing for inline callbacks and captures the actual array
  even when the guard accepts a wider type. The false side of `partition` uses `GuardRest<A[number], S>` (#29, #32).
- `ArrayKept` specializes the CPL-07 rule below for arrays. Disjoint elements leave `never`, and an open
  generic input keeps its intersection with the guard. For `Array.isArray`, use the input's array members
  instead of propagating `any[]` into a known list. The stream and control helpers still use `Kept` (#32, #33).

## Type guards in `takeWhile` of arrays — 2026-12-25

- [x] **TW-DC-1 — The signatures are those of `filter`.** Each element that `takeWhile` takes has passed the predicate, so
  a guard says as much about the result as in `filter`: what is taken is the first part of what `filter` gives. The two
  signatures for guards are the same, word for word, so what CPL-07 and the reviews of `filter` found holds here
  too. Validate TW-01/TW-02.
- [x] **TW-DC-2 — The signatures stay copied.** `find` and `partition` have their own as well, and an editor and the
  messages for errors show the name of the type: `TakeWhile`, not `Filter`. Validate TW-05.
- [x] **TW-DC-3 — `dropWhile` stays as it is.** It leaves out the first elements only. A later one can be what the guard
  accepts, so neither the guard nor its opposite holds for the result. That the first element does not fit the guard
  could only be said of a tuple. Validate TW-03.
- [x] **TW-DC-4 — New errors are accepted.** They are the ones of `filter`: an array that is joined with the whole list, is
  searched for one of its elements or gets back what the guard took out, a guard that is never true for the value, and
  in a function with a type parameter a guard for another type under a declared `T[]`. Validate TW-04.
- [x] **TW-DC-5 — A dead link gets a page if the function exists.** `takeWhile`, `dropWhile`, `flatten` and `zipWith` of
  arrays get one. fp-pack has no `slice`, `findIndex`, or `reject` and `partition` for streams: those cards show a
  function that it has. `pipeAsync` had a wrong address. Validate TW-06.
- [x] **TW-DC-6 — Version 0.22.0.** Owner's decision on 2026-12-25. Not 0.21.1, because the narrower array can give new
  compile errors (TW-DC-4). Validate REL-16.

## Predicates from other calls in `when`, `unless` and `ifElse` — 2026-12-25

- [x] **PC-DC-1 — The type of the value comes from the place of the call.** The signatures of 0.20.0 look for T in the
  predicate. In a pipe `some((p) => ...)` is typed before the pipe has its say, and `p` was `unknown`; a predicate for
  `unknown` made T `unknown` too. The new signatures in front take T only from what the place hands in, the parameter
  of the function that is wanted there, and the predicate has its own type P. Validate PC-01/PC-03.
- [x] **PC-DC-2 — A signature that does not fit has to be out early.** TypeScript gives a callback its type once, from
  the first signature that looks possible, and at that time it skips calls that make a function, such as `some(...)`.
  So neither the predicate nor the callback can rule out a signature in time. The number of arguments can: the rest
  parameter `...none` is `[]` if the place says what T is, and `[Unfit]` if it does not. One argument is missing then,
  and the signatures of 0.20.0 answer. An editor lists the parameter when you type `when(` outside of a pipe, so it has
  a name that says what it is for, `onlyWhereTheValueIsKnown`. Validate PC-04.
- [x] **PC-DC-3 — What the place wants back does not decide T.** The first version read T from the result too, to help
  the last function of `compose`. Then `compose(trim, unless(isText, String))` took a `string` and not `unknown`
  any more, and `Promise<any>.then(unless((x) => ...))` gave `x` the type of the next step. Validate PC-04.
- [x] **PC-DC-4 — The wanted result only protects literals.** TypeScript works out the type of `() => 'a'` once, also
  for a signature that is out a moment later, and without a literal in sight it is `string`. `compose((v: 'a' | 'b') =>
  v, when((v) => v === 'b', () => 'a'))` was rejected for that reason. `Hint` shows the wanted result to R in this case
  only. Nothing has the type `Hint`, so R can still be no more than T there. Validate PC-04.
- [x] **PC-DC-5 — The types answer before TypeScript knows the predicate.** As in GC-DC-14: P is `never` while TypeScript
  asks what the callback in `some((p) => ...)` gets. `Open` and `Asked` keep the predicate out of the answer then.
  This is what the old signatures needed for calls with the value as the last argument. Validate PC-01.
- [x] **PC-DC-6 — A generic guard of your own is left to the old signatures.** `<V>(value: V | undefined) => value is V`
  has to be filled in with the type of the value first, which only a parameter of the type `P & Predicate<T>` does.
  `Generic` finds such a guard: it is not the same as the function with its types written out. `isNil` goes the same
  way and gives what it did. Validate PC-04.
- [x] **PC-DC-7 — A value of type `any` is left to them too.** Otherwise the result is `any` where 0.20.0 took the type of
  the predicate. In a function with a type parameter TypeScript sometimes asks with `any` for T, so a predicate for
  `unknown` gives `unknown` there, as before; recorded as a known limit. Validate PC-04.
- [x] **PC-DC-8 — The old signatures stay, behind the new ones.** For everything that the place does not type. Explicit
  type arguments leave T at its default, `unknown`, so the new signatures are out and `when<A, B>(...)` means what it
  did. An extra type parameter as in GC-DC-9 is not needed. Validate PC-04.
- [x] **PC-DC-9 — The helper types stay copied.** PRED-DC-7 as before; no type in the results needs a name outside.
  Validate PC-05.
- [x] **PC-DC-10 — A second message after an error can name a function.** For a call that fits no signature TypeScript
  goes on with the first one that has a rest parameter, so the result of `when(check, change, value)` is
  `(value: unknown) => unknown` then. The first message does not change, with one exception: for a predicate from another
  call with a wrong annotation, `when(some((n: number) => ...), (p) => p)` on a `Post[]`, it is at the callback and not
  at `when`. The callback has the type of the value by then, and the last signature, which follows the predicate, does
  not take it. The message names both types. With the signatures for the value in front, a
  wrong call in a pipe gives a value where a function belongs, and the steps behind it have errors as well: 37
  messages instead of 32 for 18 typical mistakes, 31 in 0.20.0. Accepted.
- [x] **PC-DC-11 — The cost is accepted.** Type instantiations for a file with 120 pipes of eight steps 199,000 → 268,000,
  for 300 saved functions and 600 calls with the value 121,000 → 136,000. The check of such a file takes up to 0.4
  seconds longer. Validate PC-05.
- [x] **PC-DC-12 — Version 0.21.0.** Owner's decision on 2026-12-25. Not 0.20.1, because a value that was `any` has its
  type now, which can give new compile errors. Validate REL-15.

## Type guards in `guard` and `cond` — 2026-12-24

- [x] **GC-DC-1 — `guard` answers with what is left of the value, in the words of `unless`.** The value goes on, so
  the result is the member of T that the guard accepts and not the wider type that the guard names (PRED-DC-11).
  The default is added unless it fits already: `'draft' | 'live'` and not `'draft' | 'live' | 'draft'`, and a
  default of type `any` leaves T. Without a type guard the result is T, as before. See GC-DC-15 for objects and
  lists. Validate GC-01/GC-04.
- [x] **GC-DC-2 — The default must fit the type of the value.** `guard((v) => v === 'draft', 'live')` on a
  `'draft' | 'live'` gives both, and a default of `0` is rejected. Unchanged from 0.19.0. Validate GC-01.
- [x] **GC-DC-3 — A saved `guard` without a type takes the type with the value.** For `guard(complement(isNil),
  'anon')` alone nothing says what T is. The result is then `<V>(value: V) => (V & {}) | string`. The same signature
  serves both cases, because a callback gets its type once, from the first signature that TypeScript tries.
  Validate GC-01.
- [x] **GC-DC-4 — `cond` has one type parameter for each of sixteen predicates.** What each of them leaves is worked out
  in the type of the list: `Later` goes from branch to branch with the rest. TypeScript asks for it while it goes
  through the list, so the predicate of the third branch gets its type before it is read itself. Validate GC-02.

  Tried first:
  - One signature for each number of branches, the shortest first. A callback gets its type from the first signature,
    where the later branches do not exist, and a `() => 'b'` in them became `string`.
  - Optional branches, `[Branch, Branch?, ...]`. They let `undefined` in place of a branch, which fails at runtime.
    `& readonly object[]` rejects it but made every call three times as expensive, because TypeScript compares all
    methods of an array for it. `Beginnings` lists the lengths instead.
  - A constraint `P2 extends Predicate<T2>` for the later predicates. It is enough for most lists. When
    predicates are callbacks and no branch uses its value, `[isText, () => 0], [(v) => v === null, () => 0],
    [(v) => typeof v === 'number' || v, () => 0]`, TypeScript works out the constraint of the third before it has
    read the second.
  - A type parameter for each rest too, `T2 = Failed<T, P1>`, `T3 = Failed<T2, P2>`. The first version had them. A type
    parameter that has only a default does not exist yet where GC-DC-14 needs it.
- [x] **GC-DC-5 — Sixteen branches, then the rest together.** The branches from the seventeenth on share what the
  sixteenth leaves. Ten were the first choice and cost 15 to 20% less, but a list with one branch for each member of
  a union can be longer than that. The type of the rest has no default and the constraint `{} | null | undefined`: with
  `unknown` a literal in a list with a declared result became a `string`. Validate GC-02.
- [x] **GC-DC-6 — A branch that no value reaches keeps the type.** After guards for every member nothing is left and
  the last `[() => true, (v) => ...]` would get `never`. That branch is written for the value that the types do not
  know, so it gets the type from before, as in `unless` and `ifElse` (CPL-DC-11). Validate GC-04.
- [x] **GC-DC-7 — `{}` is never ruled out by a guard for objects.** After `isNil` an `unknown` value is `{}`.
  TypeScript says that `{}` is an `object`, but it can be a text. Without this rule the value after `[isNil, ...],
  [isObject, ...]` had a type that did not hold for a string. `ifElse`, `when`, `unless` and `partition` use
  `GuardRest` for the same case. If the remainder still includes the guarded type, `complement` returns a plain
  predicate because its false branch could otherwise narrow to `never`. Validate GC-04.
- [x] **GC-DC-8 — Every question about a type parameter gets its answer at once.** In `<T>(x: T | null, d: T) =>
  guard((v) => v !== null, d, x)` a type that waits for T could not be used in the function. The answer there is
  `T & S`, and for the opposite of `isNil` it is `T & {}`. In `cond` the rest after `isNil` goes through `Received`,
  the type of a pipe step: with the bare `T & {}` TypeScript cannot write the declaration file of an exported
  function that has a branch `(v) => pipe(v, ...)` (TS5088). Validate GC-03/GC-06.
- [x] **GC-DC-9 — The old signatures stay, behind the new ones.** They serve explicit type arguments, a list from a
  variable and a list that the new ones reject. No new signature takes two type arguments, so that `guard<A, B>(...)`
  and `cond<A, B>(...)` mean what they did. For that the signature of GC-DC-12 has `_Third`, a type parameter without
  use. Without it `cond<string, 'a' | 'b'>([[check, () => 'a'], ...])` took the two for T and the first result.
  Validate GC-05.
- [x] **GC-DC-10 — The helper types stay copied.** PRED-DC-7 as before. `guard` and `cond` have no type in their
  results that needs a name outside. Validate GC-06.
- [x] **GC-DC-11 — A later predicate is asked for a function with a `length`.** `[predicate: P & Check<T>, ...]`
  gives a callback in the list its parameter. With the plain function type `(value: T) => boolean` TypeScript fills
  in the type parameter of a generic guard, and `isNil` in the second branch was read as a guard for nothing: the
  branches behind it still had the `null`. TypeScript does this only where a type has nothing but one call
  signature. Every function has a `length`, so nothing else changes. Validate GC-02.
- [x] **GC-DC-12 — A saved list takes the type from its first predicate, or it is generic.** In place, the value says
  what T is. In `const label = cond([...])` the annotation of the first predicate does. If it says nothing, because
  the predicate is generic like `isNil`, takes `any` or has no parameter, the list is rejected (`Unsaid`) and the next
  signature makes it a function with a type parameter, `<T>(value: T) => ...`. Validate GC-02/GC-05.

  - In 0.19.0 most of these lists were rejected, some became generic functions and a few took `unknown`, depending on
    the order in which TypeScript had met the types. The first version of this change made all of them take `unknown`.
  - Only the first predicate decides in the generic signature. With all of them, one guard for `unknown` further down
    made the whole list take `unknown` (39 new errors in 6,000 lists instead of 9).
  - What the guards leave is not known in such a list: the callbacks get T. TypeScript also leaves the name T in the
    result when a callback puts the value into an object, as it does in 0.19.0. Dropping the signature would hide
    this only by rejecting the calls again: about 1,100 of the 6,000 compile because of it, one in eight of them with
    such a name.
- [x] **GC-DC-13 — The cost is accepted.** Type instantiations for a file with 200 calls: `cond` with one branch
  111,000 → 288,000, with nine 130,000 → 564,000, with five plain branches in a pipe 154,000 → 428,000 (memory
  226 → 350 MB); `guard` in a pipe 115,000 → 174,000. The check of such a file takes up to a second longer. The type
  `Next` for one branch is a part of this: written out inside `Later` it cost a third more. Validate GC-06.
- [x] **GC-DC-14 — The types answer before TypeScript knows the predicate.** In `cond([[isEmpty, ...], [() => true,
  map((p) => p.title)]])` the second callback comes from a call. TypeScript asks what the list wants there while it
  still collects the types, to give it to the `(p) => ...` inside, and every type parameter without a candidate is
  `never` then. The first version answered `never`, and `p` was `unknown`. Now each type has an answer for this moment:
  a predicate that is `never` takes nothing, so the callback gets what the predicates that are known leave, and at
  least the type of the value. The same for a predicate from a call, `some((p) => ...)`. A union, `P | Predicate<T>`,
  would be shorter, but TypeScript takes the type of a plain callback from the wrong half of it. Validate GC-05.
- [x] **GC-DC-15 — The default stands for the member of T that it fits.** `guard(isDone, { id: 'x' })` on a
  `{ id: string; done?: boolean }` gave `Done | { id: string }`, and `v.done` behind it was an error. `Fitting` adds the
  missing optional properties. A list becomes the list of T, and of two types that fit each other only the wider one
  stays: TypeScript keeps both in `Shape[] | Circle[]`, and `map` cannot read that. Validate GC-01/GC-05.
- [x] **GC-DC-16 — Where only the result is known, it says what the value is.** In `compose(trim,
  guard(complement(isNil), 'x'))` nothing names the value, but `trim` wants a string. 0.19.0 had one type for value and
  result, so the value was a `string`. The new signatures do not take T from the result on purpose: `const f: (name:
  string | null) => string = guard(...)` must not make it `string`. So the type that is wanted has a type parameter of
  its own, W, and T is W when neither the place nor the predicate names T. Validate GC-05.
- [x] **GC-DC-17 — Version 0.20.0.** Owner's decision on 2026-12-25. Not 0.19.1, because a narrower type can give new
  compile errors. Validate REL-14.


## Type guards through `complement` — 2026-12-24

- [x] **CPL-DC-1 — `complement` has one new signature in front of the old ones.** It takes the predicate as P,
  reads the guard from it and rejects a predicate without an opposite, which then goes to the old signatures. In
  `filter(complement(some((v) => v.done)))` TypeScript gives `v` its type once, from the first signature that it
  tries. So the new one says as much about the parameters as the old one: `P | ((...args: T) => boolean)`. With
  `P & ...` nothing is left inside of the inner call, because P is `never` there at first, and `v` was `unknown`.
  Validate CPL-05.

  Tried first: a generic result for every guard, `<V extends T>(value: V) => value is ...`, which does not say
  what its value is, and two signatures that read T and S from the guard. Both lost the type of a callback that
  0.18.0 has.
- [x] **CPL-DC-2 — A guard stays a guard only when the rest has a type.** TypeScript concludes from
  `value is X` that a value that fails is not an X. The rest of a `User` that is not an `Admin` is still
  written `User`, and `value is User` leaves `never` for the admins: `notAdmin(user) ? 0 : user.role` would
  stop compiling. `HasRest<T, S>` therefore asks whether S is made of whole members of T. The same for
  `any`, `unknown`, brands, and `(v: string) => v === 'draft'`. Validate CPL-03/CPL-04.
- [x] **CPL-DC-3 — The opposite of `isNil` is `<V>(value: V) => value is V & {}`, whatever the value.**
  It always names a V, so `<T>(xs: T[]): T[] => filter(complement(isNil))(xs)` compiles. `Exclude<V, null |
  undefined>` stays open for a type parameter, and 15 type tests failed with it. A guard like `isNil` is found by
  questions with fixed types (`IsNilGuard<P>`): it takes every value, and of `'a' | null | undefined` it names both
  `null` and `undefined` and nothing else. `V & {}` is what `NonNullable<V>` stands for. With the name an editor
  shows `NonNullable<string | number | null>[]` for a `(string | number)[]`. Validate CPL-01/CPL-04.
- [x] **CPL-DC-4 — `Names<P>` can answer `[{}]`.** `when`, `unless` and `ifElse` know from PRED-DC-9 which of
  `null` and `undefined` a guard names. A guard for everything else is the third case: what it accepts is
  `T & {}`, and what is left is the part of `null | undefined` that the value can be (`Possible<P>`). Without
  it these helpers read S from P, and `when(complement(isNil), (v) => v.id)` was rejected in a pipe.
  Validate CPL-02.
- [x] **CPL-DC-5 — How such a guard is recognised.** In a function with a type parameter the question must have
  an answer at once, or the callers get a type that nothing accepts. Two questions do:
  - A generic guard is asked with fixed types: of `'a' | null | undefined` it names `'a'`. This also finds
    `<T>(value: T | null | undefined) => value is T`, for which 0.18.0 had no type that worked. A guard for
    `any` answers yes to everything, and a second question takes it out.
  - A guard that has the type of the value already is asked whether S is its own parameter without `null` and
    `undefined`. Both sides are read from P. Comparing P with something written with T stays open, because
    TypeScript does not replace T inside of P in the same way.

  Both come after the questions for `isNil`: asked first, they stayed open for `isNil` in a generic function,
  and about 45 type tests failed. Validate CPL-02/CPL-05.
- [x] **CPL-DC-6 — Two type parameters in the new signature, without a default.** `complement<[number]>(...)`
  has one and goes to the old signatures. Validate CPL-05.
- [x] **CPL-DC-7 — The union in the rest of `isNil` stays as it is.** `T & Exclude<{} | Possible<P>, N>` looks
  like a shorter way to write `(T & {}) | (T & Exclude<Possible<P>, N>)` for all three cases. In a generic
  function the short form is open as a whole, and `unless((v) => v == null, (v) => v.id, x)` stopped
  compiling. Pinned in `complement.type-test.ts`. Validate CPL-05.
- [x] **CPL-DC-8 — A guard has an opposite only when it takes something and something is left.** `isPost`, a
  guard for a `Post` that takes an `unknown`, is used on a `Post[]` to find broken entries:
  `rows.filter(complement(isPost))`. By the rules of TypeScript nothing is left, and the result would be `never[]`.
  It is a `Post[]`, as before. The other way round, `value is Extract<V, undefined>` names `never` as long as V is
  not known. Its opposite would name every value and leave `never` for `undefined`. Validate CPL-04.
- [x] **CPL-DC-9 — Without `strictNullChecks` a guard for `null` has no opposite.** `null` belongs to every type
  there, and `NonNullable<Post>` would leave `never` for the other side. The two questions, `IsNilGuard<P>` and
  `HasRest<T, S>`, answer no by themselves. A guard for members of a union, such as `isCircle`, has its opposite in
  this mode too. Validate CPL-05.
- [x] **CPL-DC-10 — In `unless` the type that is expected of the result does not decide T.** In
  `const name: string = pipe(maybeName, unless(complement(isNil), () => 'anon'))` T became `string`, and the step
  did not take the `null`. This is older and had nothing to do with `complement`: 0.18.0 rejects
  `unless((v) => typeof v === 'string', String)` for a `string | number` in the same place. `when` accepts it. The
  result is now computed from `Given<T, P>`, like the parameter of the callback (PRED-DC-5). Validate CPL-02.
- [x] **CPL-DC-11 — `unless` and `ifElse` keep T when `null` and `undefined` cannot be there.** A guard
  `(value: T | undefined) => value is T` has an `undefined` in its parameter that a `Post` has not. What is left
  was `never`, and `unless(isDefined, (v) => String(v))` was rejected for a `Post`. The question is asked of
  `T & Possible<P>`, the rest itself, and the answer is T, as for every other guard (`Rest<T, S>`). Validate
  CPL-02/CPL-05.
- [x] **CPL-DC-12 — The value and the guard decide the result together (`Kept<T, S, Call>`).** Found in the
  review: with a guard whose parameter is wider than the value, the opposite named members that the value cannot
  have, and correct code of 0.18.0 stopped compiling. `Kept` is S as long as S is a part of T, and otherwise what T
  and S have in common, member by member. If they have nothing in common it stays S, as before.
  - It is asked in the helpers and not in `complement`, which does not know the value. A result of `complement`
    that waits for the value, `<V extends T>(value: V) => value is Exclude<V, S>`, was tried first. `when`, `unless`
    and values of type `any` lost their types with it.
  - So a guard without `complement` gets the better type too: `filter(isObject, postsAndTexts)` is a `Post[]`
    and no longer an `object[]`.
  - In a function with a type parameter the answer must be there at once (CPL-DC-5). It is S there. `Call` is a
    type parameter of the signature that keeps the question open until there is a call.
  - The array functions read the array as a whole (`A`). With its elements only, `readonly E[]`, a
    `string[] | number[]` has no single E, and `filter(isString, either)` became an `unknown[]`.
  - Only leaving out the members of S that T cannot have was not enough: of `'draft' | 5` and a guard for
    `string` it left `string`, and not `'draft'`.
  - `T & S` is for two types of which neither holds the other, a `Post` and `{ done: boolean }`. It is left out if a
    member of T already holds S: `Page`, and not `Page | (Post & Page)`.

  Validate CPL-07.
- [x] **CPL-DC-13 — A guard that can be called without an argument keeps that.** `Opposite` writes the parameter
  as `value?: T` if P can be called with none. Validate CPL-07.
- [x] **CPL-DC-14 — `Kept` is public, as `GuardKept`.** It stands in the signatures of eight functions, and a saved
  `stream.filter(guard)` has it in its type. PRED-DC-7 keeps helper types local so that no name becomes
  permanent (DECL-DC-3). That still holds for the questions in `when`, `unless` and `ifElse`, which stay copied. For
  this one it would mean eight copies and a long written type, so it follows `PipeAsyncReturn` (PRED-DC-20). Types
  only: `composition/kept.ts` is not in the built JavaScript. Validate CPL-05/CPL-06.
- [x] **CPL-DC-15 — Version 0.19.0.** Owner's decision on 2026-12-24. Not 0.18.1, because a narrower type can give
  new compile errors, and `GuardKept` is a new public name. Validate REL-13.

## Predicate types design — 2026-12-23

- [x] **PRED-DC-1 — Fix the predicates, not the helpers.** `(value: any) => boolean` is a candidate
  for the helper's `T`, and `any` wins over the type that the pipe expects. `unknown` in its place
  is loud but no better: `T` becomes `unknown`. A generic predicate, `<T>(value: T) => boolean`,
  gives no candidate, so `T` comes from the pipe. All ten helpers are fixed by this; only `guard`
  needs a signature of its own for the use without a pipe (PRED-DC-12). Validate
  PRED-01.
- [x] **PRED-DC-2 — Only `isNil` becomes a type guard.** It is true for exactly `null` and
  `undefined`, so both sides are known. An empty array has the type of a full one, `isType` takes any
  string, and a path that exists says nothing about its value. Validate PRED-02.
- [x] **PRED-DC-3 — The guard names `null | undefined` for `any`.** With `value is T & (null | undefined)`
  the guard is `value is any` for an `any`, and TypeScript leaves `never` on the other side:
  `isNil(x) ? 0 : x.foo` would stop compiling. That code is common, so `Nil<T>` treats `any`
  separately. A guard without T, `value is null | undefined`, was tried too: T then grows by
  `undefined` in `when` and `unless`. See PRED-DC-13 for the exact type. Validate PRED-04.
- [x] **PRED-DC-4 — `when` returns `Exclude<T, S> | R`, `unless` the part of T that S names, `| R`
  (PRED-DC-11).** A guard that says no excludes S, the rule that TypeScript uses for `else` and
  `ifElse` for its third argument. When the callback returns a T, the overload now infers R as well,
  so `when(isNil, () => 'anon')` on `string | null` is `string`. Without a type guard the result is
  still T. Since TypeScript 5.5 `(v) => v === 's'` is a type guard as well. Validate PRED-03.
- [x] **PRED-DC-5 — A callback does not decide T.** Its parameter is not an inference site any more
  (`Given`). In `unless(isNil, (v: Post) => v.title)` T became `Post`, and the step then rejected
  `Post | null`. `NoInfer` does the same, but stays visible as `NoInfer<Post>` in the result of a
  callback that returns its parameter. A callback decides T only when nothing else does (PRED-DC-14).
  Validate PRED-02/PRED-05.
- [x] **PRED-DC-6 — One more signature for generic guards.** TypeScript first looks at a step
  without its generic arguments. `isNil` is one, and `P & Predicate<T>` is then a plain predicate that
  rejects a callback for a part of T. The extra signature takes the predicate as `P` alone. It stands
  after the others, because T is not inferred from the predicate there, and because a guard signature
  in front leaves inline callbacks such as `tap(...)` typed as `unknown` (see the comment in
  `when.ts`). A signature with the guard as `S` works too, but not in a function with a type
  parameter, where `S extends T` cannot be checked. Validate PRED-02/PRED-07.
- [x] **PRED-DC-7 — No new public types for the helpers.** The helper types stay local to each file, so
  TypeScript writes them out in declaration files and no name becomes permanent (DECL-DC-3). The price is
  the same few lines in `when.ts`, `unless.ts` and `ifElse.ts`. The async pipes got one public name,
  `PipeAsyncReturn` (PRED-DC-20), because it stands in their signatures. Validate PRED-06.
- [x] **PRED-DC-9 — What a guard for `null` or `undefined` leaves is read from T, not from P.** In
  `<T extends Item>(x: T | null) => pipe(x, when(isNil, stop), ...)` P holds the T of the function, and
  TypeScript does not replace it for a caller. The result was then a type that nothing accepts, worse
  than the `any` before. `Names<P>` has its answer inside the function already, and everything else is
  computed from T: `null`, `undefined`, both, or neither when the value can be none of them, as for a
  `T extends Item`. The first version knew only the guard for both; for a `T extends string` or
  `T extends Item | null` TypeScript names only `null`, and `unless(isNil, (v) => v.trim())` did not
  compile. A generic guard of your own is still read from P, except one for a value that is
  there (CPL-DC-4). How the rest is computed: PRED-DC-17. Validate PRED-07.
- [x] **PRED-DC-10 — The check of the first step reads the input once.** `TakesUnknown` stayed
  unresolved for a generic function that another function returned, and the pipeline could not be
  called. 0.17.4 has this too, for a generic predicate of your own; with PRED-DC-1 the predicates of
  fp-pack would show it. `InputKeysOf<F>` gives the same answer and is always resolved.
  Validate PRED-08.
- [x] **PRED-DC-11 — `unless` keeps the types of the value when a guard names more.** `Array.isArray`
  names `any[]`, and a guard for `Record<string, unknown>` accepts a `Post`. The first version returned
  that S, so `unless(Array.isArray, (v) => [v], x)` on `string | string[]` became `any[]`, which 0.17.4
  did not do. `Narrowed<T, S>` follows the rule of TypeScript: the members of T that S names, and
  `T & S` when it names none, for example a guard for a brand. Two differences. An `any[]` counts as
  `readonly unknown[]`, so that a `readonly string[]` stays what it is. And when S names one member, an
  object type beside it stays as `T & S`: TypeScript does not find an interface assignable to
  `Record<string, unknown>` and drops it, but at runtime the guard accepts it. The parameter of the
  callback in `when` and `ifElse` is still S, as in 0.17.4. Validate PRED-01/PRED-05.
- [x] **PRED-DC-12 — `guard` has a signature for a predicate without a type.** Its default value must be
  a T, and in `const orAnon = guard(complement(isNil), 'anon')` nothing names T. The new signature
  returns `<V>(value: V) => V | D`. It applies only while T is unknown: in a pipe the default must fit
  the value, as before. `guard(complement(isNil))('anon')`, one argument at a time, has a signature of
  its own for the same reason: T came from the default there, and the value had to be a `string`.
  Validate PRED-01/PRED-05.
- [x] **PRED-DC-13 — The guard of `isNil` names a part of T, also for TypeScript.** `Nil<T>` was
  `null | undefined` in its branch for `any`. For a type parameter TypeScript does not know which branch
  applies, so `Nil<T>` was not a T, and `<T>(xs: T[]): T[] => filter(complement(isNil))(xs)` did not
  compile; the same for `unless`, `find`, `takeWhile`, `dropWhile` and `guard`.
  `Extract<null | undefined, T>` is the same type for `any`, and always a T. `(value: T) => value is ...`,
  without the `| Nil<T>` in the parameter, was tried first: pipes in generic functions then failed.
  Validate PRED-05/PRED-07.
- [x] **PRED-DC-14 — A saved helper takes T from the annotation of its callback.** In
  `when(isNil, (v: Post | null | undefined) => post)` nothing else names T, and the callback accepts what
  `isNil` names, so the call was accepted with an `unknown` T. The signature for generic guards now has
  `Annotated<F>` as the default of T. A default is used only when nothing gives T, so PRED-DC-5 holds.
  It is on that signature alone: on the first ones an inline `tap(...)` gets `unknown` again. A callback
  of type `any` is left to the other signatures (`NotAny`); with `any` TypeScript takes this one first
  and returns `unknown`. F stands in front of T, so `when<Post | null, number>(...)` must not reach this
  signature: F, R and P have no default, and two type arguments are too few for it. Validate PRED-05.
- [x] **PRED-DC-15 — Without `strictNullChecks` the helpers do not ask what a guard names.** There `null`
  belongs to every type and every guard for `null` looks like one that names nothing. `Names<P>` is then
  `false`, and the type is read from P. The packed check compiles one file in this mode.
  Validate PRED-05/PRED-06.
- [x] **PRED-DC-16 — `evolve` takes every value for a transformation without a type.** It reads the input
  of a transformation from its parameter, and for `complement(isNil)` that is `never`. No value fits, so
  `evolve({ nick: complement(isNil) })` could not be called. The pipes, `curry` and the other
  functions that read a function type were compared too; none of them lost a call. Validate PRED-05.
- [x] **PRED-DC-17 — The rest of the value is `T & {}`, and the other one of `null` and `undefined` only if the
  value can be it.** `Exclude<T, null | undefined>` in every result made the written types longer with each
  step: 184,000 characters after three early exits, and an error (TS7056) after five. `T & {}` is the same type,
  is always a T, and TypeScript reads `v['a']` from it. When a guard names only one of the two, the other one
  stays in the value. `Possible<P>` asks the parameter of the guard for it: a method type is compared in both
  directions, so there is an answer at once, also for a type parameter. Two other ways were tried. Asking
  whether the guard names exactly one of them is unsound: a guard of your own, `value is Extract<V, null>`,
  lost the `undefined`. Leaving it out of the type unless T is known keeps the long types.
  Validate PRED-06/PRED-07.
- [x] **PRED-DC-18 — `isNil` takes `T | NoInfer<Nil<T>>`.** Without `NoInfer`, TypeScript took `Nil<T>` as a
  candidate for T when a second helper with `isNil` followed in the same pipe of a generic function, and the
  step was rejected. `NoInfer` needs TS 5.4; `curryN` uses it already. AX-DC-1 did not use it for `Received`,
  and still does not: where nothing else gives the type, `Received` must read it from the annotation of the
  next step, and dozens of type tests need that. Validate PRED-07.
- [x] **PRED-DC-19 — A step reads what the step before it returned as one type.** `Received<R, P>` was
  `Exclude<R, never>`, around a second type for what the pipe passes on. For a type parameter that is a union
  of open conditional types, which TypeScript cannot compare with itself in the next step. Now it is
  `[R] extends [any] ? NextValue<P, R> : never`: one name, which yields to every other candidate as before.
  `IsFn` asks first whether the value can be `null` or `undefined`, because that has an answer for `T | null`.
  Validate PRED-06/PRED-07.
- [x] **PRED-DC-20 — A step of an async pipe returns one type, with the Promise in it.** With
  `R | Promise<R>` a callback `async () => 0` in `when(isNil, ...)` had to return the type of the value.
  `AsyncReturn<R>` infers R alone, and the pipe awaits it where it reads it. The Promise is still accepted,
  because `pipeAsync<number, Post>(1, load)` names the value and not the Promise; 0.17.4 accepted that. It
  stands behind an index that TypeScript does not infer through. Tried and left: `R` alone rejects such type
  arguments, and with `strictFunctionTypes: false` the annotation of the next step; `NoInfer<Promise<R>>`
  gives `never` after a step of type `any`; an index into a tuple, without `NoInfer` in the condition, loses
  a step that returns `list[index]`. A side effect: a Promise inside a Promise is awaited in the type too, as
  at runtime. Validate PRED-02/PRED-05.
- [x] **PRED-DC-21 — When a callback returns `any`, so do `when` and `unless`.** Phases 1 to 6 gave the type
  of the value: `unless(isNil, (v) => JSON.parse(v))` was `null` for the next step, which is wrong and
  rejects `(v) => v?.user`. Now it is `any`, as in `isNil(v) ? v : JSON.parse(v)`. `any` is found with an
  identity check (`IsAny`), because a plain conditional type stays open for a type parameter and is written
  twice at every step. A signature that leaves the case to the next one, as 0.17.4 did, was tried: 276 of
  9,009 generated calls failed. One difference to 0.17.4 is left: a callback of the type
  `(...args: any[]) => any` gave the type of the value there. Validate PRED-05.
- [x] **PRED-DC-22 — In a generic function a callback gets the rest of the value as `Received<...>`.** Of
  `First<"pipe", T | null> & {}` TypeScript reads only the constraint of T, so `v[key]` with a
  `K extends keyof T` did not compile in `unless` and `ifElse`; 0.17.4 accepted it. `Received` is public
  already, so it is written as one name; a local type for the same purpose was written out twice at every
  step. For the same reason `Head` asks first whether the first value can be `null` or `undefined`: it is data
  then, and a `T extends (n: number) => string` can be called. A `T` that can be a function and not `null`
  stays the first step. Validate PRED-07.
- [x] **PRED-DC-8 — Version 0.18.0.** Owner's decision on 2026-12-24. Not 0.17.5, because code that relied
  on the `any` can get new compile errors. Validate REL-12.

## Pull request checks design — 2026-12-24

- [x] **CI-DC-1 — One job that runs `pnpm release:check`.** It is the command of the release workflow and
  of `prepublishOnly` (REL-DC-3), so a pull request that passes can be released. Separate jobs for types,
  tests and docs would each install and build again, and the list could differ from the gate.
  Validate CI-01.
- [x] **CI-DC-2 — TypeScript 6.0 and 7.0 check the packed package, not the source.** This closes the matrix
  that DC-5 asked for. `check-packed-pipe.mjs` already takes other compilers, and it reads what users
  install: the declaration files, the type tests against them and the documentation examples. The source
  passes on 6.0.3. On 7.0.2 one comparison in `pipe.util.array.type-test.ts` fails, on main as well: the
  result depends on another comparison in the next line, and alone it passes. The versions are pinned, so
  that a new TypeScript release does not break a pull request. Validate CI-02.
- [x] **CI-DC-3 — `pull_request` with read access.** Not `pull_request_target`, which would run the code of a
  fork with the rights of this repository. A newer push to a pull request cancels the older run; runs on
  main are not cancelled. Validate CI-03.

## Declaration files design — 2026-12-23

- [x] **DECL-DC-1 — Export every type that a declaration file can name.** TypeScript writes an
  exported alias by its name, so its name must be reachable from `fp-pack`. An alias that no module
  exports is written out in full instead. Validate DECL-01/DECL-03.
- [x] **DECL-DC-2 — Flat names with a prefix.** `export type * as Internal from ...` would hide them
  from completion, but TypeScript finds no name through a namespace: every tested version still
  reports TS2742. The names are `PipeFirst`, `PipeReceived` and so on, because words like `First`
  or `Step` would show up in the completion of every project. TypeScript writes the public name.
  Validate DECL-01.
- [x] **DECL-DC-3 — A public name is permanent.** Published declaration files of other packages
  contain it. Renaming or removing one, or changing the order of its parameters, breaks them.
- [x] **DECL-DC-4 — A recursive type has a name and stays open.** TypeScript writes a recursive type
  without a name about ten levels deep and then puts `any`, or fails to read its own output. A name is
  lost too when the first condition of the type can be decided early, such as a depth counter. So
  the condition on the open part comes first (`PathValue`, `SetPath`, `DeepElement`, `DeepLeaf`).
  Validate DECL-02. `merge` and `mergeDeep` have one alias for each side. Without it the types are
  right but long: 100,000 characters for two `mergeDeep` steps in a pipe, which took 19 seconds to
  read, instead of 1,700 and one second. Validate DECL-05.
- [x] **DECL-DC-5 — Compare results, not generic types.** TypeScript calls two equal open conditional
  types different. The check therefore calls every export with real values, once through the source
  and once through the written file. Validate DECL-02.

## Agent check with Claude design — 2026-12-23

- [x] **CHECK-DC-1 — Subagents of a Claude Code session answer.** They need no API key. Each one
  starts without this conversation, reads one prompt file, writes one answer file and reports that
  it is done; any other tool call makes the answer invalid. Their system prompt and settings are those of Claude Code,
  so the result is not comparable with direct API calls. Validate CHECK-05.
- [x] **CHECK-DC-2 — Sonnet and Haiku.** A smaller model shows more easily where the skill is
  unclear than the strongest one. Validate CHECK-01.
- [x] **CHECK-DC-3 — The prompt has the shipped `SKILL.md`**, the specification and the
  declarations of the services. It says "use fp-pack and follow the guide" and names no pipe. The
  exception is `plan`, whose existing code has one, so it does not count for CHECK-01.
  Validate CHECK-01.
- [x] **CHECK-DC-4 — The tasks of the benchmark (W1 to W6).** W3 is synchronous, so that
  `pipeSideEffect` is the right answer once. BENCH-DC-6 to BENCH-DC-8 also apply. Validate
  CHECK-03.
- [x] **CHECK-DC-5 — The type checker decides which pipe is right.** For each pipe call the
  grader asks TypeScript whether a step returns a Promise and whether one can return a
  `SideEffect`, and reads the decision table with that. Validate CHECK-04.
- [x] **CHECK-DC-6 — Repairs are tested with planted mistakes.** All first answers compiled, so
  there was nothing to repair. Each reference solution gets one typical mistake, and Haiku sees the
  file, the specification and the output of `tsc`, once with the skill and once without. The second
  shows what the messages say on their own. Validate CHECK-02.
- [x] **CHECK-DC-7 — The skill asks where the type is, not only which type it is.** `Property 'id'
  does not exist on type 'User | SideEffect<...>'` is the message for a wrong pipe and also for the
  unhandled result of a right one. `pipeDiagnostics.test.ts` pins both. Validate CHECK-06.

## Agent benchmark design — 2026-12-23: proposal, on hold

On hold since the owner's decision of 2026-12-23: no API keys and no budget. The open decisions
below stay open.

`[x]` follows from the issue or from a fact in the repository. `[ ]` needs the owner's decision
and is `TBD` until then.

### Open decisions, in the order they are asked

- [ ] **BENCH-DC-1 — What a model may read: TBD.** Models know neverthrow and Effect from their
  training and fp-pack hardly at all.
  - A: nothing. Measures what models remember, and says little about fp-pack in use.
  - B (recommended): the guide that ships in each npm package: `SKILL.md` of fp-pack (19 kB),
    `AGENTS.md` of Effect (22 kB), `README.md` of neverthrow (51 kB), nothing for `try/catch`.
    This is what an agent finds in a project that has the library, and nobody picks or writes
    a guide for the benchmark.
  - C: both. Also shows how much a guide helps, for 1.7 to 1.9 times the price of B.
- [ ] **BENCH-DC-2 — Models, and who runs them: TBD.** Proposal: one model per company in a
  comparable price range. It decides which API keys are needed.
- [ ] **BENCH-DC-3 — Repetitions and spending limit: TBD.** See "Size and price".
- [ ] **BENCH-DC-4 — Publishing: TBD.** Proposal: publish every result, also when fp-pack does
  not come out ahead, and mention it in the README only after the owner has read it.

### Decided

- [x] **BENCH-DC-5 — Direct API calls, one answer and at most one repair.** The issue asks for
  the first answer and for one compiler round trip. The second turn contains only the output of
  `tsc`, never the result of the tests. Consequence: a model cannot open the files that a guide
  links to. Effect's guide links to example files, so this costs Effect something; the report
  says so. Validate BENCH-02/BENCH-05.
- [x] **BENCH-DC-6 — Behavior decides, not the look of the code.** Each service can return each
  of its expected failures and can throw. The tests inject these one at a time and compare the
  reply. Validate BENCH-03.
- [x] **BENCH-DC-7 — No order workflow.** `SKILL.md` and the README contain almost the exact
  workflow the issue names (validate, stock, charge, notify), so it would measure copying. The
  tasks use other domains. Validate BENCH-07.
- [x] **BENCH-DC-8 — Tasks that do not favor fp-pack are included.** Collecting several failures
  and recovering from one are not what a pipe that stops at the first failure is made for.
  Leaving them out would decide the result in advance. Validate BENCH-08.
- [x] **BENCH-DC-9 — Separate programs for asking and grading.** `generate` has network and key
  and writes raw answers; `grade` has neither and runs the answers in a child process with a
  time limit, no write access and only the allowed imports. Validate BENCH-09.
- [x] **BENCH-DC-10 — Outside the pnpm workspace**, like `examples/order-workflow`, with pinned
  versions: fp-pack 0.17.2, neverthrow 8.2.0, Effect 4.2.1, TypeScript 5.9.3.

### Tasks (proposal)

Each task has a short specification, `services.ts` and the signature to export. The hidden tests
are the same for all styles.

| ID | Workflow | What makes it hard |
|---|---|---|
| BENCH-W1 | Refund a payment: load, check the period, call the bank, write the ledger | Four failures, one reply each |
| BENCH-W2 | Book an appointment: hold a slot, take a deposit, confirm | Release the slot when a later step fails, and still report the first failure |
| BENCH-W3 | Import contacts from rows | Report every bad row, not only the first |
| BENCH-W4 | Get a shipping quote | Retry on `TIMEOUT`, then use a second provider |
| BENCH-W5 | Change existing code: a service has gained a failure | The request does not name the place to change |
| BENCH-W6 | Wrap an SDK that throws | Expected exceptions become failures, unexpected ones must not disappear |

W1, W5 and W6 suit fp-pack; W3 and W4 suit the others at least as well; W2 is open.

### What one answer is graded on

| Measure | Definition |
|---|---|
| First answer passes | `tsc` strict has no error, all tests pass, the assigned style and no other is used |
| Repaired | The type check failed at first and everything passes after one turn |
| Hidden failure | An injected failure ends in a success reply, a wrong failure or silence |
| Escaped failure | An expected failure rejects the Promise instead of giving its reply |
| Missed by the compiler | The answer passes `tsc` and still has a hidden or escaped failure |
| Review size | Lines after Prettier, without blank lines and comments |
| Tokens | `usage` of the API: output with and without reasoning where the API reports it |

"Missed by the compiler" is the number that tests the claim of the issue: that `tsc` catches what
an agent gets wrong. Casts, `any` and `@ts-ignore` are counted separately.

An answer that was cut off, refused, or served by another model, and a request that failed, go
to `errors.jsonl` and are not scored as wrong answers. Their number is in the report.

### Size and price (estimate of 2026-12-23)

6 tasks x 4 styles x 5 repetitions = 120 answers per model, 360 for three models, so 90 per
style. At that size the 95% interval of an 80% pass rate is 71% to 87%: it shows large
differences, not small ones. Per model alone (30 per style) it is 63% to 90%.

Standard price with option B. Low: 2,500 output tokens, a quarter needs the second turn. High:
8,000 output tokens, every answer needs it.

| Model | Input / output per 1M tokens | 120 answers |
|---|---|---|
| Claude Opus 5.6 | $4 / $20 | $13 to $48 |
| Claude Sonnet 5.6 | $2 / $10 | $7 to $24 |
| GPT-6.3 Astra | $8 / $40 | $26 to $96 |
| GPT-6.2 Sol | $2 / $10 | $7 to $24 |
| Gemini 4 Carbon | $4 / $20 | $13 to $48 |

Input is estimated at three characters per token. The batch prices of all three companies are half
of this. Prices: price pages of Anthropic, [OpenAI](https://developers.openai.com/api/docs/pricing)
and [Google](https://aistudio.google.com/docs/pricing); check them again before a paid run. The
pilot replaces these assumptions with measured tokens.

### Risks

- **Everything passes.** Strong models may solve all tasks in all styles, and the benchmark would
  show nothing. The pilot looks for this first; the answer is harder tasks, not other metrics.
- **The authors also make fp-pack.** BENCH-08, BENCH-09 and BENCH-DC-8 are the answer to that.
- **Training data.** The repository is public, so later models may have seen the tasks. The
  report names the date and the exact models.

## Error pipeline comparison design — 2026-12-22

- [x] **CMP-DC-1 — Facts instead of judgements.** The table says what each version returns,
  what the compiler reports for two mistakes and how large the bundle is. `try/catch` is the
  shortest version and the text says so. Validate CMP-02.
- [x] **CMP-DC-2 — Services return expected failures.** A declined card is a value, as in an
  HTTP API, so no version needs to convert an exception. Validate CMP-01.
- [x] **CMP-DC-3 — The example is outside the pnpm workspace.** Effect alone installs 88 MB.
  The folder pins its versions and installs the published fp-pack; the packed check compiles
  the fp-pack version against the current build. Validate CMP-03/CMP-05.
- [x] **CMP-DC-4 — One visible version, three folded.** Four code blocks in a row would move
  the comparison table out of sight. Validate CMP-02.

## Saved pipeline types design — 2026-12-22

- [x] **NEST-DC-1 — One generic signature instead of two overloads.** When TypeScript infers
  from an overloaded function, it reads the last overload and puts `unknown` in place of
  its type parameter. That overload was the one for a `SideEffect` input, so every nested
  result had `SideEffect<unknown>`. Repeating the plain overload last was rejected: it
  drops the failures of the step before without an error. Validate NEST-01/NEST-02.
- [x] **NEST-DC-2 — A mark in the constraint.** `ReturnType` and `Parameters` put the
  constraint in place of the type parameter. The mark `NoInput` in `AnySideEffect` tells
  this case from a real `SideEffect<unknown>`, so `Parameters` shows the plain input.
  Validate NEST-01.
- [x] **NEST-DC-3 — Checks that resolve for a type parameter.** `unknown extends A` and
  `Exclude` stay unresolved inside a generic function, and a pipeline saved there could not
  be called. `savedPipeline.ts` compares with a mapped type and with a method instead, and
  explains why. Validate NEST-02.
- [x] **NEST-DC-4 — The helper types are public.** An application that emits declarations
  for its own pipelines must be able to name them. Validate NEST-01 (the packed check
  emits declarations).

## Node declarations design — 2026-12-22

- [x] **NODE-DC-1 — Rewrite the emitted declarations.** `scripts/node-types.mjs` runs after
  the builds and adds the extensions, so the 170 source files keep their imports. It stops
  the build when a relative path has no declaration file. Validate NODE-01.
- [x] **NODE-DC-2 — A CommonJS copy of the declarations.** The package is
  `"type": "module"`, so a `.d.ts` file describes an ES module, and TypeScript rejects it in
  a Node16 file that uses `require` (TS1479). Each `.d.ts` gets a `.d.cts` next to it. The
  download grows from 374 to 428 kB. Bundled code does not change. Validate NODE-01/NODE-02.
- [x] **NODE-DC-3 — `types` per condition.** One `types` entry for both conditions would
  give `require` the ES module declarations again. Validate NODE-01.

## Golden path design — 2026-12-22

- [x] **GP-DC-1 — Sync failures use `pipeSideEffect`.** Owner decision, 2026-12-22. The
  issue sends every fallible workflow to `pipeAsyncSideEffect`, which would make sync code
  return a Promise. The third row costs little: it depends only on whether a step is
  async, and the compiler names the pipe to switch to. Validate GP-01.
- [x] **GP-DC-2 — `pipeAsyncSideEffect` for all async steps, fallible or not.** With no
  `SideEffect` its result is the same plain `Promise<T>` as `pipeAsync`, and adding a
  failure later does not change the pipe. One difference remains: after an `any` step the
  result includes `SideEffect<unknown>`, because `any` could hold one. The rules therefore
  ask for a type where untyped data enters. Validate GP-01/GP-03.
- [x] **GP-DC-3 — Diagnostics follow the table.** `pipe` with a Promise said `Use
  pipeAsync`, which sent an agent to a pipe the table does not contain. Validate GP-04.
- [x] **GP-DC-4 — The packed check compares the copies.** The add-on page had
  fallen behind the add-on: three lines were missing and one was outdated. Validate
  GP-01/GP-02.

## Pipe diagnostics design — 2026-12-22

Supersedes the signatures and `PipeError` of the Pipe Soundness Revision below. Shared
types live in `src/implement/composition/pipeCheck.ts`.

- [x] **AX-DC-1 — A step never decides what the step before it returns.** With
  `s1: (value: A) => R1, s2: (value: R1) => R2`, the parameter annotation of `s2` was an
  inference candidate for `R1`, so `s1` or the whole call was reported. Later steps now
  take `Received<R1>` (`Exclude<R1, never>`; since 2026-12-24 another form, PRED-DC-19), a conditional
  type that yields to every other candidate. The SideEffect pipes already had this form. A plain `[R] extends
  [never]` conditional makes `pipe(n, anyFn, tap(...))` return `never`, so the form
  matters. The intrinsic `NoInfer` needs TS 5.4 and was not used. Validate AX-01/AX-05.
- [x] **AX-DC-2 — A skipped first argument is not a mismatch.** TypeScript first infers
  without arguments such as `from(1)` or `map(fn)`. `I` then has no candidate, and a
  default of `unknown` made the first annotated step fail. The default is the marker
  `NotInferred`, for which `First` accepts any step. Validate AX-01.
- [x] **AX-DC-3 — The generated signature decides; the fallback explains.** The variadic
  signature reports only reasons with a direct fix. When the compiler's own message is
  enough, its parameter list is one longer than the call, which removes it from the
  report. It accepts calls beyond 32 steps and steps the generated signatures cannot
  infer (`flag ? toText : toNumber`). While a call has untyped lambdas its parameter list
  is too long as well; otherwise it would type those lambdas as `any`. `any` values stay
  with the generated signature, which infers more. Validate AX-02/AX-03/AX-05.
- [x] **AX-DC-4 — `Args` has one inference site.** A failing list written as
  `[...Args, unknown]` lets TypeScript infer `Args` without the last step and accept the
  broken call. The failing list goes through `infer Rejected`. Validate AX-01.
- [x] **AX-DC-5 — Do not await the input in the runtime.** `pipeAsync(promise, step)`
  could be made to work, but it would change what a step typed for a Promise receives.
  Reporting it changes no running program. Validate AX-04.
- [x] **AX-DC-6 — `runPipeResult` follows a Promise; the other two do not.** Owner
  decision, 2026-12-22. For `runPipeResult` both readings of a Promise give the same
  value once awaited, so it can take the Promise of an async pipeline and the Promise a
  sync pipeline ends with. `matchSideEffect` cannot: `value` would receive the resolved
  value or the Promise depending on the pipeline. A Promise is anything with a `then`
  method, as in `await` and the stream helpers, and in the types `PromiseLike`. Validate
  AX-08.
- [x] **AX-DC-7 — Reject the un-awaited pipeline without closing generic callers.** A
  condition on the argument's own type stays unresolved for `T | SideEffect<E>` and
  rejects it. `Settled<V>` depends on a separate `V`, inferred only from a Promise, so for
  every other argument it is `unknown` and accepts. Validate AX-09.
- [x] **AX-DC-8 — A type parameter is checked by its constraint.** Found in the review of
  PR 10. `First` chose between `Head` and `any`. For `<T>(x: T) => pipe(x, step)` that
  choice stays open, so TypeScript used both and the input became `any`: wrong first steps
  compiled. The entry is `never` now, which also accepts any step in the first pass
  (AX-DC-2). With that alone, correct steps fail as on 0.16.0, because the constraint of
  `Head` still contains the function-first result. `Head` therefore distributes over the
  input, which lets TypeScript put the constraint of `T` in its place. Validate AX-10.
- [x] **AX-DC-9 — A Promise input is awaited, not solved by another pipe.** No pipe awaits
  its input, so "Use pipeAsyncSideEffect" on step 1 led to a second error. All pipes say
  to await it. `pipe` and `pipeAsync` add `and use pipeAsyncSideEffect` when the Promise
  can hold a `SideEffect`. Validate AX-11.

## Pre-release review fixes design — 2026-11-07

- [x] **RF-DC-3 — Guard overloads must not poison callbacks.** TypeScript fixes an
  unannotated callback's parameter type the first time an overload contextually
  types it, even if that overload is then rejected. A plain boolean predicate
  first meets the type-guard overloads, where `S` falls back to `T` and
  `Exclude<T, S>` is `never`; the false branch keeps `never`. The guard overloads
  use `[Exclude<T, S>] extends [never] ? T : Exclude<T, S>` for the false side, so
  a rejected guard attempt leaves the input type. A guard covering all of `T`
  gives its unreachable branch `T` instead of `never`, which is harmless.
  Same-type `when`/`unless` overloads must not infer `T` from the callback result
  of an already fixed callback; they take `T` from the input only. Validate RF-03.
- [x] **RF-DC-4 — Examples teach the 0.16 forms.** Saved stream pipelines become
  value-first pipelines inside a typed function; `path` drops output generics and
  uses literal paths for precise results; async `flatMap` uses `toAsync`. Validate
  RF-04/RF-05.
- [x] **RF-DC-5 — One conditional overload family.** `ifElse`/`when`/`unless`
  declare one overload per arity with `P extends Predicate<T>`; `Passed<T, P>` and
  `Failed<T, P>` read a type predicate from `P` (guard narrowing) or fall back to
  `T`. No rejected guard attempt is left to fix an inline callback such as
  `tap(...)` at `unknown`. Same-type overloads (`NoInfer<T>` result) stay first;
  explicit type arguments from earlier versions (`ifElse<T, RTrue, RFalse>`,
  `when`/`unless<T, R>`) keep legacy overloads at the end. Validate RF-06.
- [x] **RF-DC-6 — Read the first step at its own parameter type.** Function-first
  pipes read the first step's output as `F extends (a: A) => infer R`, `A` being
  its parameter. A generic step's bare return type collapsed to `never` for stream
  partials whose element depends on the input (`filter`), erasing every later
  step. Applies to pipe, pipeAsync, both SideEffect pipes and pipeWithDeps. Saved
  stream pipelines accept sync or async input, collectors keep their 0.15 result
  types, and iterator results are the honest sync/async union (pipeHint or a
  typed wrapper gives a sync iterator). Validate RF-07.
- [x] **RF-DC-7 — Name every type an inferred stream step shows.** `fp-pack` and
  `fp-pack/stream` export the stream helper types (`InputFor`, `InputItem`,
  `IteratorResultFor`, ...) so consumers can emit declarations for exported saved
  steps and pipelines. Validate RF-08.

## Release 0.16.0 design — 2026-11-07

- [x] **REL-DC-1 — Manual trigger, main only.** `.github/workflows/release.yml`
  has only `workflow_dispatch`. Its first step fails unless the run is on
  `refs/heads/main`, so a merge never publishes and another branch cannot.
- [x] **REL-DC-2 — The version decides.** `scripts/release-version-check.mjs`
  compares package.json with npm's published versions. Already published: notice
  and stop successfully. Newer stable x.y.z: publish. Lower, or a prerelease:
  fail with a message (prereleases need a dist-tag and stay manual). npm itself
  still refuses a duplicate version. A registry error stops the run.
- [x] **REL-DC-3 — Same gate as a local publish.** CI runs `pnpm release:check`
  (prepublishOnly's command), then `npm publish --ignore-scripts` so the gate does
  not run twice. `dry_run` runs everything with `npm publish --dry-run`, no tag.
- [x] **REL-DC-4 — Tokenless auth first.** npm trusted publishing (OIDC,
  `id-token: write`, npm 11.5.1+) needs no stored secret and adds provenance; a
  one-time npmjs.com setting names this repository and `release.yml`. An optional
  `NPM_TOKEN` secret is the fallback. A real publish pushes the lightweight tag
  `fp-pack@<version>`, matching earlier tags.
- [x] **REL-DC-5 — Docs follow main.** `.github/workflows/docs.yml`, modelled on
  lithent's, runs on pushes to main that touch `docs/**`, `src/**` (the playground
  runs the library source) or the workspace manifests, and on manual dispatch
  from main only. It builds the docs and replaces `assets/` plus the built files
  on gh-pages, leaving older files there untouched, then commits as
  github-actions[bot]. Docs can briefly describe a version before its manual npm
  release, so run the release right after merging a version bump.

## Combined-branch review fixes design — 2026-10-23

- [x] **RF-DC-1 — Never hold an error behind a pending read.** Async zip inputs
  are async generators (`toAsync`), and a generator's `return()` waits behind a
  pending `next()`. When the paired read rejects, request `return()` on both
  inputs without awaiting it: the rejection propagates now and the pending input
  closes after its read settles. On this path a cleanup failure is ignored in
  favour of the original error. Completion and early termination keep awaited,
  ordered cleanup (right still closes if left throws). zip and zipWith share one
  helper. Validate RF-01.
- [x] **RF-DC-2 — Document the removed catch-all.** The compose signature block
  shows the right-to-left typed overloads and the checked variadic form; it no
  longer lists `Array<(input: any) => any>`. The CHANGELOG migration names the
  replacements: a tuple (`as const` works) or `reduceRight` over a homogeneous
  list. Validate RF-02.

## Interactive playground design — 2026-10-23

- [x] **PG-DC-1 — Integrate without constraining the demo.** Add `/playground`
  and `/ko/playground`, a full-width page with its own compact navigation. Keep
  the existing documentation layout for other routes. Validate PG-01.
- [x] **PG-DC-2 — Real, deterministic labs.** A typed scenario module imports
  the current root/stream implementation, returns observable stages and results,
  and carries curated control presets with independent expected values. Six
  tabs, random challenges, live controls and a batch verification drawer provide
  varied paths. Invalid numeric input is bounded/validated. Validate PG-02/03.
- [x] **PG-DC-3 — Genuine inference evidence.** A lazy Web Worker uses the
  existing TypeScript dependency, bundled standard libs and checkout source in
  a virtual compiler host. Strict/exactOptionalPropertyTypes checks return real
  top-level inferred variable types and diagnostics. Editable source is never
  executed. Worker errors/timeouts can be retried; stale replies are ignored.
  Tests run the same compiler host against valid/invalid examples. Validate PG-04.
- [x] **PG-DC-4 — Interaction ownership.** Each run has an incrementing request
  ID; superseded results cannot overwrite the active lab. Cleanup disposes
  workers/timers when leaving the page. Visible loading, failure and reset paths,
  labeled keyboard-operable controls and responsive grid prevent hidden state.
  Validate PG-05 with runtime hardening and browser interaction.
- [x] **PG-DC-5 — Source and hosting.** Create a feature branch from curryN;
  retain the canonical docs and source there. Publish a new owner-private Site
  containing a static build of the same docs, defaulting to Korean playground.
  Keep Site identity/source snapshot in its own workspace, outside fp-pack git.
  Use Sites workflow; no main merge or release. Validate PG-06.

This document describes the internal design decisions and architectural choices made in fp-pack.

## curryN design — 2026-10-23

See REQUIREMENTS CN-*; the existing root document set is canonical.

- [x] **CN-DC-1 — Separate explicit policy.** Add `curryN(arity, fn)` and
  `CurriedN<Fn, Arity>` beside curry. The existing curry implementation and types
  stay intact. The number controls execution timing; function types supply
  parameter and result information. Validate CN-01/CN-07.
- [x] **CN-DC-2 — Threshold and forwarding.** Return a collector without eagerly
  calling fn, including for zero. Accumulate immutable argument lists; once the
  threshold is met, forward every supplied value. Empty calls do not finish a
  positive stage; undefined consumes a slot and lets JavaScript apply defaults.
  No placeholders. Validate CN-02–04, repeated partial use and rest overflow.
- [x] **CN-DC-3 — Bounded, checked counts.** Accept literal counts 0–32 to keep
  recursive type work bounded. Statically reject counts that cannot form a
  valid original call (below its required prefix or above finite parameter
  capacity). Noninteger/out-of-range runtime counts throw RangeError; nonfunction
  input throws TypeError. Dynamic number counts have no precise static stage
  contract and are rejected. Validate CN-05 and the 0/32 boundaries.
- [x] **CN-DC-4 — Consume actual prefixes.** Type each call from valid prefixes
  of remaining parameters, preserving undefined on optional entries and rest
  element types. Compute remaining count/parameters from the supplied tuple;
  expose the result only once that tuple proves completion. Extra values must
  remain valid for fn. Unbounded spreads with uncertain completion return unknown.
  Function/count unions remain conservative. Validate CN-03/CN-05/CN-06.
- [x] **CN-DC-5 — Preserve honest inference.** Contextually type function-valued
  parameters and retain literal/Promise results. Use no unchecked public catchall.
  Explicit this contracts require binding; arbitrary generic/overload extraction
  retains the compiler's established boundaries. Add paired positive/negative
  cases and installed-consumer declaration emission. Validate CN-06/CN-08.
  Export the stage interface `CurriedArgs<Parameters, Arity, Result>` as well as
  the checked `CurriedN<Fn, Arity>` alias: inferred exported partials must name a
  public type during consumer declaration emission (a private stage caused TS4023).

Implementation scope: one composition module and barrel exports, focused runtime
and type fixtures, existing consumer script, discoverable EN/KO pages and bundled
authoring guidance. No curry refactor is required to add the collector.

## Inference Usability Revision (2026-10-22)

This is the active cross-utility contract. Requirements IU-* are in REQUIREMENTS.md;
the older architecture and dated pipe revision below remain historical evidence.

- [x] **IU-DC-1 — Infer where information arrives.** Put independent generics on
  the returned call accepting their evidence. A saved count-only stream operation
  remains generic; its returned function derives element and execution mode from
  its input. Contextual and stored-callback overloads remain separate because
  overloading the returned function alone loses inline pipe inference. Branch
  result generics are introduced when the corresponding handler is supplied.
  Validate IU-06/IU-09 with inline and stored partial applications.
- [x] **IU-DC-2 — Preserve explicit execution modes.** Async stream callbacks
  operate on an AsyncIterable or promised iterable. Normalize ordinary inputs
  once with existing `toAsync`. Sync-only traversal never treats a Promise as a
  predicate result or iterable/accumulator; reject invalid combinations statically
  and fail clearly for untyped callers. `map`/`zipWith` may still produce a sync
  iterable of Promise values (their map semantics); `toArray` resolves values.
  This avoids runtime guessing from function names or eagerly executing a lazy
  callback. Tighten previously accepted but broken overloads and document migration.
  Validate IU-07 across sync, async, promised input, PromiseLike results and early exits.
- [x] **IU-DC-3 — Model transformations, not assertions.** Evolve maps changed
  keys to callback outputs; merge models right precedence including optional keys;
  deep merge recursively follows object merge semantics. Path operations compute
  bounded results from path tuples and source types; dynamic paths remain broad.
  Deep array flattening derives leaf types. Validate IU-01/IU-03 with changed key
  types, nested objects, unions, invalid downstream calls and actual values.
- [x] **IU-DC-4 — Preserve useful input information.** Optional keys remain
  optional; required property reads remain required; readonly arrays are accepted
  by nonmutating operations. Defaults do not constrain the original input to the
  fallback's narrow type. Type guards narrow the accepted branch; plain boolean
  predicates keep conservative results. Validate IU-02/IU-04/IU-05.
- [x] **IU-DC-5 — Keep sound composition.** Remove unchecked compose fallbacks
  and verify its reverse connections; preserve pipe's generated signatures and
  brands. Improve single generic steps only where their real unary call shape is
  preserved; no new ambiguous execution mode. Validate IU-08 with positive and
  negative examples, zero-arg/optional entries and long typed chains.
- [x] **IU-DC-6 — Preserve effects and test inference itself.** Keep effect E in
  match handlers, preserve existing explicit-generic compatibility where sound,
  and test inferred values without casts. New regressions exercise source and
  installed declarations. Validate IU-10/IU-11/IU-12.

Implementation boundaries: use small shared internal type helpers only for shared
contracts (object overwrite/path and stream input modes), rather than one universal
conditional type engine. Bounded recursion must degrade to unknown instead of any.
Do not change package version or publish as part of this branch. Add an Unreleased
migration entry and update the affected user documentation before integration exits.

Trade-offs: explicit async input is a semantic boundary, not a type hint. Fully
curried untyped callbacks may lose contextual typing across successive calls; the
combined partial-application form remains the supported inference-first form.
Any residual generic-first limitation is recorded with a tested alternative.

Hardening details: optional evolve entries union the retained source value with
the transformed output. Deep merge enumerates own enumerable string/symbol keys.
Stored stream callbacks accept async inputs only when the awaited input is valid
for their parameter type. Sync accumulators reject Promise results and Promise
initial values; use an async source for asynchronous accumulation.

## Table of Contents

- [Pipe Architecture](#pipe-architecture)
  - [Overview](#overview)
  - [Design Philosophy](#design-philosophy)
  - [Pipe Variants Matrix](#pipe-variants-matrix)
  - [Type System Architecture](#type-system-architecture)
  - [Overload Strategy](#overload-strategy)
  - [ValidateFn Mechanism](#validatefn-mechanism)
  - [SideEffect Handling](#sideeffect-handling)
  - [pipeWithDeps Wrapper](#pipewithdeps-wrapper)
  - [Design Trade-offs](#design-trade-offs)
  - [Completeness Statement](#completeness-statement)
- [Pipe Soundness Revision (0.15.0)](#pipe-soundness-revision-0150)

---

## Pipe Architecture

> **0.15.0:** The sections below describe the 0.14 architecture (8 pipe variants, `ValidateFn`, separate overload groups) and are kept as history. The current design is in [Pipe Soundness Revision (0.15.0)](#pipe-soundness-revision-0150): 4 pipes, one signature per arity, deprecated `*Strict` aliases.

### Overview

The pipe system is the core of fp-pack, providing function composition utilities with comprehensive TypeScript type support. The architecture consists of 9 pipe variants designed to cover all common use cases while maintaining optimal developer experience (DX) and type safety.

### Design Philosophy

The pipe system follows these core principles:

1. **Inference-First for DX**: Default pipe variants prioritize TypeScript's natural type inference, allowing inline lambdas to "just work" without explicit type annotations.

2. **Explicit Strictness**: Strict variants (`*Strict`) provide compile-time type checking at each pipeline step, catching mismatches early at the cost of requiring more type hints.

3. **Separation of Concerns**: Rather than attempting to achieve both perfect inference and strict validation in a single function (which is impossible due to TypeScript limitations), we provide separate variants for each use case.

4. **Consistency**: All variants follow identical structural patterns, making the API predictable and learnable.

### Pipe Variants Matrix

| Function | Sync/Async | SideEffect | Strict | Primary Use Case |
|----------|------------|------------|--------|------------------|
| `pipe` | sync | ❌ | ❌ | General-purpose, inline lambdas |
| `pipeStrict` | sync | ❌ | ✅ | Pre-defined function composition |
| `pipeSideEffect` | sync | ✅ | ❌ | Error handling with early return |
| `pipeSideEffectStrict` | sync | ✅ | ✅ | Strict error handling |
| `pipeAsync` | async | ❌ | ❌ | Async operations, inline lambdas |
| `pipeAsyncStrict` | async | ❌ | ✅ | Pre-defined async composition |
| `pipeAsyncSideEffect` | async | ✅ | ❌ | Async error handling |
| `pipeAsyncSideEffectStrict` | async | ✅ | ✅ | Strict async error handling |
| `pipeWithDeps` | wrapper | all | - | Dependency injection pattern |

### Type System Architecture

#### Core Type Definitions

Each pipe variant defines its own set of core types for independence and clarity:

```typescript
// Error marker type for compile-time feedback
type PipeError<From, To> = { __pipe_error: ['pipe', From, '->', To] };

// Prevents TypeScript from inferring through this position
type NoInfer<T> = [T][T extends any ? 0 : never];

// Function type extractors
type FnInput<F> = F extends (a: infer A) => any ? A : never;
type FnOutput<F> = F extends (...args: any[]) => infer R ? R : never;

// For async variants
type FnValue<F> = Awaited<FnReturn<F>>;

// For SideEffect variants
type NonSideEffect<T> = Exclude<T, SideEffect<any>>;
type MaybeSideEffect<T> = T | SideEffect<any>;
```

#### ValidateFn Type

The validation mechanism differs between permissive and strict variants:

**Permissive (pipe, pipeAsync, etc.):**
```typescript
type ValidateFn<Fn extends UnaryFn<any, any>, Expected> =
  (Fn extends (a: NoInfer<Expected>) => any
    ? Fn
    : Fn & PipeError<Expected, FnInput<Fn>>) &
  ((a: NoInfer<Expected>) => any);
```

**Strict (pipeStrict, pipeAsyncStrict, etc.):**
```typescript
type ValidateFn<Fn extends UnaryFn<any, any>, Expected> =
  ([Expected] extends [FnInput<Fn>]
    ? Fn
    : Fn & PipeError<Expected, FnInput<Fn>>) &
  ((a: NoInfer<Expected>) => any);
```

The key difference: Strict variants use tuple wrapping `[Expected] extends [FnInput<Fn>]` for more rigorous type checking.

### Overload Strategy

Each pipe variant supports three usage patterns through function overloads:

#### 1. Data-First Pattern
```typescript
// Value flows through immediately
pipe(1, fn1, fn2, fn3)  // Returns result directly
```

#### 2. Function-First with ZeroFn
```typescript
// First function takes no arguments
pipe(() => 1, fn1, fn2)  // Returns () => result
```

#### 3. Function-First with UnaryFn
```typescript
// Creates a reusable pipeline
pipe(fn1, fn2, fn3)  // Returns (input) => result
```

#### Overload Structure

Each variant provides:
- **10 explicit overloads** for each pattern (1-10 functions)
- **1 fallback overload** using `PipeCheck` for 11+ functions
- Total: ~30+ overloads per variant

**Data-First Overloads (Permissive):**
```typescript
function pipe<A, B, C>(
  input: NonFunction<A>,
  ab: (value: A) => B,
  bc: (value: B) => C  // Simple generic, no validation
): C;
```

**Data-First Overloads (Strict):**
```typescript
function pipeStrict<A, B, C>(
  input: NonFunction<A>,
  ab: (value: A) => B,
  bc: (value: NoInfer<B>) => C  // NoInfer blocks inference
): C;
```

**Function-First Overloads (All variants):**
```typescript
function pipe<F1 extends UnaryFn<any, any>, F2 extends UnaryFn<FnOutput<F1>, any>>(
  ab: F1,
  bc: ValidateFn<F2, FnOutput<F1>>  // Always uses ValidateFn
): (a: FnInput<F1>) => FnOutput<F2>;
```

### ValidateFn Mechanism

#### How It Works

1. **Type Extraction**: `FnInput<Fn>` extracts the parameter type of the function
2. **Compatibility Check**: Compares `Expected` (previous output) with `FnInput<Fn>` (current input)
3. **Error Injection**: On mismatch, intersects `Fn` with `PipeError<Expected, FnInput<Fn>>`
4. **Compile Feedback**: The `PipeError` type appears in IDE hover information

#### Example Error Output

```typescript
const fn1 = (id: number) => id;
const fn2 = (userName: string) => userName;

pipeStrict(1, fn1, fn2);
// Error: Type '(userName: string) => string' is not assignable...
// Hover shows: { __pipe_strict_error: ['pipeStrict', number, '->', string] }
```

### SideEffect Handling

#### Runtime Behavior

SideEffect variants implement early-return semantics:

```typescript
function pipeSideEffect(...args: Array<any>) {
  const run = (init: any, funcs: Array<(input: any) => any>) => {
    let acc = init;
    for (const fn of funcs) {
      if (isSideEffect(acc)) {
        return acc;  // Early return on SideEffect
      }
      acc = fn(acc);
    }
    return acc;
  };
  // ...
}
```

#### Type-Level SideEffect Tracking

**Permissive SideEffect:**
```typescript
type MaybeSideEffect<T> = T | SideEffect<any>;
type PipeResult<F> = MaybeSideEffect<FnValue<F>>;
```

**Strict SideEffect:**
```typescript
type EffectOfFn<F> = EffectOfReturn<FnReturn<F>>;
type EffectsOf<Fns extends AnyFn[]> = EffectOfFn<Fns[number]>;
type StrictResult<FLast, Fns extends AnyFn[]> =
  MaybeSideEffect<FnValue<FLast>, EffectsOf<Fns>>;
```

Strict variants track the exact error types from each step, providing precise union types in the result.

### pipeWithDeps Wrapper

`pipeWithDeps` enables dependency injection by wrapping any pipe variant:

```typescript
const myPipe = pipeWithDeps(pipeSideEffectStrict);

// Usage: each step receives (value, deps)
const result = myPipe(
  initialValue,
  (value, deps) => deps.service.process(value),
  (value, deps) => deps.logger.log(value)
)(dependencies);
```

#### Type Preservation

Uses branded types to preserve strict behavior:

```typescript
const pipeStrictWithBrand = pipeStrict as typeof pipeStrict & {
  readonly __pipe_strict: true
};
```

`pipeWithDeps` detects these brands via overloads to return the correct wrapped type.

### Design Trade-offs

#### Why Not a Single "Smart" Pipe?

We investigated `SmartValidateFn` - an approach attempting to validate type compatibility while preserving inference:

```typescript
type AreCompatible<A, B> = A extends B ? true : B extends A ? true : false;
type SmartValidateFn<Fn, Expected> =
  AreCompatible<Expected, FnInput<Fn>> extends true
    ? Fn
    : Fn & PipeError<Expected, FnInput<Fn>>;
```

**Test Results:**

| Test Case | Result |
|-----------|--------|
| Inline + Inline | ✅ Works |
| Pre-defined + Pre-defined (type match) | ✅ Works |
| Pre-defined + Pre-defined (type mismatch) | ✅ Catches error |
| **Inline → Pre-defined (mixed)** | ❌ **Inference breaks** |

The mixed case (`pipe(1, x => x.toString(), strToStr)`) causes the second function's parameter to be inferred as `unknown` instead of `string`.

**Conclusion**: TypeScript's generic inference algorithm cannot simultaneously:
1. Allow natural type flow for inference
2. Validate type compatibility at each step

This is a fundamental limitation of TypeScript's type system, not a solvable problem.

> **Superseded (2026-10-01):** The `SmartValidateFn` conclusion still holds, but it was not the reason `pipe` missed mismatches. The leak came from the variadic fallback overloads. See [Pipe Soundness Revision](#pipe-soundness-revision-0150).

#### The Chosen Solution: Separation

| Approach | Inference | Validation | Use Case |
|----------|-----------|------------|----------|
| `pipe` | ✅ Excellent | ⚠️ Limited | Inline lambdas (~99% of cases) |
| `pipeStrict` | ⚠️ Limited | ✅ Full | Pre-defined function composition |

This separation provides:
- Best DX for the common case (inline lambdas)
- Full type safety when explicitly needed (strict variants)
- No breaking changes or regressions
- Clear mental model for users

### Completeness Statement

> **Superseded (2026-10-01):** The statements below were disproved by experiment. See [Pipe Soundness Revision](#pipe-soundness-revision-0150).

**As of TypeScript 5.9.3, the pipe architecture represents a complete and optimal implementation within the constraints of TypeScript's type system.**

#### What Has Been Achieved

1. **Full Pattern Coverage**: All combinations of sync/async, SideEffect, and strict modes
2. **Optimal Inference**: Data-first overloads provide seamless inference for inline lambdas
3. **Strict Validation**: Function-first overloads and strict variants catch type mismatches
4. **Consistent API**: All 9 variants follow identical structural patterns
5. **Error Feedback**: `PipeError` types provide clear compile-time diagnostics
6. **Dependency Injection**: `pipeWithDeps` wrapper supports all variants

#### Why No Further Improvements Are Possible

1. **TypeScript Limitation**: The inference vs. validation trade-off is fundamental to TypeScript's generic resolution algorithm
2. **Overload Exhaustion**: All meaningful overload combinations are covered
3. **Runtime Optimization**: Implementation uses simple loops with minimal overhead
4. **Type Complexity Balance**: Current types are complex enough for correctness but not so complex as to slow down IDE performance

#### Recommended Usage

```typescript
// For inline lambdas (most common) - use permissive variants
pipe(data, x => transform(x), y => format(y))
pipeAsync(data, async x => await fetch(x), y => parse(y))

// For pre-defined function composition - use strict variants
const fn1 = (x: number) => x.toString();
const fn2 = (x: string) => x.toUpperCase();
pipeStrict(1, fn1, fn2)  // Type-checked at each step

// For error handling with early return
pipeSideEffect(data, validate, process, save)
pipeSideEffectStrict(data, validate, process, save)  // With exact error types

// For dependency injection
const myPipe = pipeWithDeps(pipeSideEffectStrict);
myPipe(data, step1, step2)(deps);
```

---

*Last reviewed: 2026-02-05*
*TypeScript version: 5.9.3*
*fp-pack version: 0.14.0*

---

## Pipe Soundness Revision (0.15.0)

### Publication preparation (2026-10-02)

- Set the package version to 0.15.0; include CHANGELOG.md in the tarball. Keep site and packaged AI guidance aligned with the inference-first four-pipe model.
- Use `prepublishOnly` to run `release:check`: type/runtime tests, a fresh package build, installed-tarball consumer checks, and documentation lint/build. The consumer's internal `npm pack` does not run `prepublishOnly`, avoiding recursion. Consumers installing the registry package do not run release checks.
- Fix the advertised CommonJS entry points: under `type: module`, the existing `.umd.js` files do not provide usable Node `require()` exports (reproduced: `require('fp-pack').pipe` is undefined). Build `.umd.cjs` counterparts and point `main` / conditional `require` exports at them; preserve `.umd.js` files for existing browser URLs.
- Exclude type-test fixtures from emitted declarations, and validate versioned skills, migration notes, ESM and CommonJS main/stream exports in the installed tarball. Exercise the full hook with `npm publish --dry-run`; publishing, tagging and merging remain owner actions.

### Inference-first follow-up (2026-10-02)

The owner clarified that minimizing user/AI type assertions and annotations is a core requirement. Safety and inference must be evaluated together. The 2026-10-02 review reproduced remaining `any` leaks for 11+ steps and default `pipeWithDeps`, a new unchecked `from()` overload in Strict wrappers, and lost optional first parameters. Earlier completion/soundness claims below are historical and do not establish release readiness.

- [x] **DC-8 — acceptance criterion:** pair negative mismatch tests with positive tests asserting precise inference from unannotated callbacks. Keep ordinary curried helpers and both entry styles working.
- [x] **DC-9 — wrappers:** use one inference/validation model per runtime mode for both default and deprecated variants. Preserve dependency intersection and precise effects. Alias deprecation is valid only after wrapper equivalence is verified.
- [x] **DC-10 — long chains:** generated single-candidate signatures cover 32 steps after the first argument. A reverse-mapped variadic prototype lost callback context (`unknown`), so it was rejected. Longer already typed chains use a checked fallback whose context is `never`, not `any`; inline chains beyond the boundary should compose smaller pipelines. `scripts/generate-pipe-overloads.mjs --check` guards generated declarations. Boundary tests verify both precise positive results and rejection of an inferred identity hiding a mismatch.
- [x] **DC-11 — entries:** preserve optional/default first parameters and `from()` entry behavior. Test positive calls as well as mismatches.

Validation: new type regressions first, existing type/runtime suite, declaration build and a packed-package consumer. Record verified compiler versions; do not infer multi-version support from one compiler run.

Historical 2026-10-01 status: **Initial implementation on `feat/pipe-soundness`; superseded by the follow-up above** with the **4-pipe model** (DC-2 = B). Every change was first validated in a scratch copy of `src` (see [Evidence](#evidence)). Requirements: `REQUIREMENTS.md`. Plan and progress: `IMPLEMENT.md`.

### Root Cause

TypeScript 7 does not change inference (it claims 6.0 parity), and the baseline probes behave identically on 5.9.3, 6.0.3, and 7.0.2. The missed mismatches come from **overload fall-through**:

| Call | Typed overload | Falls through to | Result today |
|------|----------------|------------------|--------------|
| `pipe(1, numId, strId)` | rejects (correct) | data-first `...funcs: PipeCheckWithInput<A, Fns>` | `never`, no error |
| `pipe(numId, strId)` | rejects (correct) | catch-all `(...funcs: Array<UnaryFn<any, any>>)` | `(input: any) => any` |
| `pipe(1 as number \| string, numId, …)` | rejects | data-first fallback | `string`, no error |
| `pipe({ a: 1, b: 2 }, (o: { a: number }) => o.a)` | rejects (**wrongly**: `A` inferred from the step param, so excess-property error) | data-first fallback | `never` |

`PipeCheckWithInput` is a conditional type over `Fns`, so TypeScript cannot infer `Fns` through it and the validation never fires. `PipeCheck<Fns> = Fns & (…)` (a naked intersection) does infer correctly. The function-first fallback already uses it.

### Changes

Applied to the four core pipes: `pipe`, `pipeAsync`, `pipeSideEffect`, `pipeAsyncSideEffect`.

1. **One signature per arity serves both call styles.** Data-first (`pipe(x, f, g)`) and function-first (`pipe(f, g, h)`) calls with the same number of arguments now share a single overload:
   ```ts
   type IsFn<I> = 0 extends 1 & I ? false : [I] extends [AnyFn] ? true : false; // `any` input is data
   type Head<I> = IsFn<I> extends true ? FnOutput<I> : I;
   type Result<I, Rs extends any[]> = IsFn<I> extends true
     ? PipeEntry<I, Last<Rs, FnOutput<I>>>   // (a) => R, () => R for zero-arg, (input?) => R for from()
     : Last<Rs, I>;

   function pipe<I, R1, R2>(first: I, s1: (value: Head<I>) => R1, s2: (value: R1) => R2): Result<I, [R1, R2]>;
   ```
   `Head<I>` is a conditional type, so `I` is inferred from `first` only. That replaces the `NoInfer<A>` trick: subtype inputs work and a wider union input into a narrower first step is an error. The local `NoInfer` shim, the separate data-first / ZeroFn / FromFn / F-generic function-first groups and `ValidateFn` are gone.
2. **Sound diagnostic fallback for 11+ steps, placed last** (`PipeCheckFrom`). It also makes mismatch messages name `PipeError<From, To>`.
3. **Delete the untyped catch-all overload** (`(...funcs: Array<…>) => (input: any) => any`).
4. **Unique brands per variant** so `pipeWithDeps`'s `typeof`-based dispatch keeps working.

#### Why one signature (and not separate groups)

TS tries overloads in order, and while inferring a candidate it contextually types lambdas nested in generic helper calls (`tap((x) => …)`, `filter(([e]) => …)`). Those parameter types are fixed permanently, even if the candidate is then rejected. With separate groups, whichever group came first pre-typed the other style's lambdas:

| Order | Breaks |
|-------|--------|
| data-first group first | `pipe(double, tap((x) => x.toFixed()))`: `x` fixed as the function type → error |
| function-first group first | `pipe(zip(a, b), filter(([e]) => …))`: `e` fixed as `unknown` → error (StreamZip docs example, which inferred precisely in 0.14) |

With one signature per arity there is no earlier candidate to pre-type anything. Both rows now work, as does every case in the issue #5 probe set.

Intermediate attempts that were rejected: F-generic function-first overloads with `ValidateFn` (cannot infer `tap((x) => …)` at all); plain function-first overloads before or after data-first (one of the two rows above always breaks); reordering ZeroFn/FromFn groups (TS's subtype pass picks the plain overload over `from()` anyway).

#### Behavior that is new and intentional

- Function-first pipelines whose **first step is generic** (`pipe(uniq, sort(...))`, `pipe(pick([...]), ...)`) give TS no input type, so later steps see `unknown` and mismatches are reported. In 0.14 they compiled only because the catch-all returned `(input: any) => any`. Fix: data-first (`pipe(values, uniq, ...)`), a typed wrapper (`(values: string[]) => pipe(values, ...)`) or `pipeHint`.
- Calling a unary pipeline with two arguments (`pipe(range, toArray)(0, 5)`) is an error. Use `pipe(range(0, 5), toArray)`.

### Implementation Notes (4-pipe model)

- `pipeSideEffect` / `pipeAsyncSideEffect` now hold the former `*SideEffectStrict` implementation with S1 + S2 applied. Internal `Strict*` type names were renamed to `Effect*`.
- Function-first SideEffect pipelines return `EffectUnarySignatures<A, R, E>`, a conditional on `E` that TS resolves eagerly. Hovers therefore show the call signatures (`{ (input: number): string | SideEffect<'LOW'>; <EIn>(input: number | SideEffect<EIn>): … }`) instead of an internal alias.
- `pipeWithDeps` has 4 modes (`sync`, `async`, `sideEffect`, `asyncSideEffect`). `pipeWithDeps(pipeSideEffect)` keeps the 0.14 argument handling (unchecked `Steps`, so untyped lambda steps still infer) with precise effect results. The deprecated `*SideEffectStrict` aliases dispatch to `PipeWithDepsSideEffectChecked`, which keeps their old checked-argument behavior. This is the one place where the strict aliases still differ, and it must be resolved before removing them in 1.0.
- Brands: `__pipe`, `__pipe_async`, `__pipe_side_effect`, `__pipe_async_side_effect` on the core pipes. The aliases keep or add `__pipe_strict`, `__pipe_async_strict`, `__pipe_side_effect_strict`, and `__pipe_async_side_effect_strict`.
- Test helper fix: `EffectUnion<T>` in the type-tests returned `unknown` for effect-free results (an `Extract` that is `never` is not distributive). It now returns `never`.
- Changed expectations keep the old type as `…ExpectedLegacy` with an `Extends<typeof x, …ExpectedLegacy>` guard. Every new type is assignable to what 0.14 promised.

### Variant Consolidation

| Variant | After revision | Evidence |
|---------|----------------|----------|
| `pipeStrict` | Redundant. Can be an alias of `pipe` (+ `__pipe_strict` brand) | v14: 0 errors, including all `pipeStrict` `@ts-expect-error` tests |
| `pipeAsyncStrict` | Redundant. Alias of `pipeAsync` | v14: 0 errors |
| `pipeSideEffectStrict` | **Not redundant.** It returns precise effect unions (`MaybeSideEffect<T, E1 \| E2>`), while `pipeSideEffect` returns `SideEffect<any>` | v15: 60 effect-type assertions fail when aliased |
| `pipeAsyncSideEffectStrict` | Not redundant (same reason) | v15 |

So the core pipe surface goes from **8 to 6** functions with no loss of capability. It can go to **4** only if DC-2 is accepted.

### SideEffect Consolidation Experiments (DC-2)

All of these start from the 6-pipe candidate. `research/pipe-soundness/reproduce.sh se4|se2` reproduces them.

**Step S1 — sound precise SideEffect pipe.** Apply the soundness recipe to `*SideEffectStrict`:
- intrinsic `NoInfer`, only on the first data-first step;
- remove `NoInfer` from the later steps (`UnaryFn<NonSideEffect<B>, C>`);
- use `PipeCheckFrom` as the diagnostic fallback.

Then alias `pipeSideEffect` / `pipeAsyncSideEffect` to it. Result: **no inference failures at all.** No implicit `any`, no lost lambda contexts, and every `pipeSideEffect` and probe case still compiles or errors as before. Every remaining failure is an `Equal<…>` assertion whose expected type changed. Runtime is unchanged (both implementations are identical).

**Step S2 — collapse `SideEffect<never>`.** `MaybeSideEffect<T, E> = [E] extends [never] ? T : T | SideEffect<E>`. A pipeline with no SideEffect-returning step now returns plain `T` instead of `T | SideEffect<never>` (or the old `T | SideEffect<any>`).

**Steps S4 + S5 — also absorb `pipe` / `pipeAsync`.** Two more changes:
- an effect-free function-first pipeline returns a plain `(input: A) => R` instead of the overloaded callable;
- a step returning `any` contributes no effect.

Then alias `pipe` / `pipeAsync` to the precise SideEffect pipes.

| Mode | Public pipes | Type-test errors (TS 5.9 / 6.0 / 7.0) | Runtime tests |
|------|-------------|------------------------------------------|---------------|
| `candidate` | 6 | 0 / 0 / 0 | 386/386 |
| `se4` (S1+S2) | **4**: `pipe`, `pipeAsync`, `pipeSideEffect`, `pipeAsyncSideEffect` | 57 / 57 / 57 | 386/386 |
| `se2` (S1+S2+S4+S5) | **2**: `pipe`, `pipeAsync` | 67 / 67 / 67 | 386/386 |

What the errors are:

| Category | se4 | se2 | Nature |
|----------|-----|-----|--------|
| `pipeSideEffect*` results: `T \| SideEffect<any>` → `T \| SideEffect<E>` (precise) or `T` (no effects) | ✔ | ✔ | **Intended type change.** Test expectations must be rewritten |
| `pipeSideEffect*` function-first: `(a) => R` → overloaded callable `{ (input: A): …; <EIn>(input: A \| SideEffect<EIn>): … }` | ✔ | only when effects exist | Intended change. Hover gets more verbose |
| `*SideEffectStrict` results: `T \| SideEffect<never>` → `T` | ✔ | ✔ | Intended (S2) |
| `runPipeResult` expectations (2) | ✔ | ✔ | Follows from the precise effect types |
| `pipeWithDeps` (6 in se4, 13 in se2) | ✔ | ✔ | **Real work item.** Its mode dispatch and `ValidateStep` assume the old signatures and must be rewritten for the merged variants |
| Pure `pipe` / `pipeAsync` / `pipeStrict` type tests | — | **all pass** (including the 12 probes) | — |
| Feeding a `SideEffect` into an **effect-free** function-first pipeline (`pipeSideEffect(f, g)(SideEffect.of(…))`) | — | 2 errors | **Capability regression in se2.** Making it generic (`<EIn = never>(input: A \| SideEffect<EIn>) => …`, experiment S6) fixes it but changes the hover of *every* pure function-first pipeline (123 errors). Not recommended |

Runtime note for se2: `pipe` would short-circuit when a step returns a `SideEffect` (today it passes the object through). The existing runtime suite passes unchanged, but this is a behavior change for any user who returns `SideEffect` from a plain `pipe`.

### Decision Checklist

- [x] **DC-1** → all four `*Strict` variants are `@deprecated` branded aliases in 0.15.x, to be removed in 1.0.
- [x] **DC-2** → **Option B (4 pipes).** Option C is rejected because it conflicts with the SideEffect philosophy. `pipeSideEffect*` is the explicit opt-in for early exit, and the effect is handled once at the boundary (`core-rules.md`: "Use `pipeSideEffect*` only when you need early exit"). If plain `pipe` short-circuits too, a pure outer pipeline can no longer receive a SideEffect as a value and handle it. In `pipe(input, validatePipeline, (r) => isSideEffect(r) ? fallback(r) : r)` the handler step would never run. Original options, for the record — how far to consolidate the SideEffect family (see [SideEffect Consolidation Experiments](#sideeffect-consolidation-experiments-dc-2)).
  - Option A (6 pipes): keep `*SideEffectStrict` separate. No type changes for anyone.
  - Option B (**4 pipes, recommended**): `pipeSideEffect` becomes precise (S1+S2) and `*SideEffectStrict` become deprecated aliases. Inference is unaffected. Result types become *narrower* (`SideEffect<any>` → `SideEffect<E>` or plain `T`). That is assignable to the old types in almost all user code, but it is a visible type change and needs a release note. It also requires the `pipeWithDeps` rework.
  - Option C (2 pipes): additionally make `pipe` / `pipeAsync` the SideEffect-aware pipes. All pure type tests and runtime tests pass. Costs: the runtime short-circuit behavior change, the "SideEffect into an effect-free pipeline" regression, and `pipeWithDeps` rework. **Recommended as a 1.0 follow-up, not in 0.15.**
- [x] **DC-3** → Option A for 0.15 (accept it; it is still an error). Function-first mismatch message. Today it is `… not assignable to parameter of type 'never'` (the last overload is data-first, so `NonFunction<fn>` = `never`). Option A: accept it for now. Option B: add a function-first diagnostic overload, which needs ordering experiments.
- [x] **DC-4** → no change. The final design needs no `NoInfer` at all (Change 1), so the minimum supported TypeScript stays where it was.
- [x] **DC-5** → deferred. Add the CI matrix first. Known TS 7 blocker: `sideEffect.ts` `runPipeResult<T, R>(result: SideEffect<R>): R` declares an unused `T`, which TS 7 reports as TS6196 (5.9/6.0 do not). This is pre-existing and needs an API-compatible fix before switching. Upgrade the dev toolchain to TS 7 (`typescript@7.0.2`). Measured type-check time is about 5× faster than 5.9. Also needs a `vite-plugin-dts` compatibility check (it uses the TS API, which TS 7 changes). **Recommended:** add a CI matrix for 5.9 / 6.0 / 7.0 first, then switch the default later.
- [x] **DC-7** → function-first pipelines that start with a generic step are reported instead of silently becoming `any` (see "Behavior that is new and intentional"). Documented in the CHANGELOG migration notes. Known pre-existing stream typing gap: `pipeAsync(zip(asyncGenA(), asyncGenB()), map(([a, b]) => …))` still cannot type the destructured tuple (it was `never` in 0.14 too).
- [x] **DC-6** → 0.15.0 with a migration note (version bump happens at release time). Release version. **Recommended:** 0.15.0 (pre-1.0 minor) with a "stricter types" migration note.

### Evidence

Reproduce with `research/pipe-soundness/` (probe file + transform script + README). Results:

| Variant (scratch copy) | Repo type-tests + 12 probes, errors on TS 5.9 / 6.0 / 7.0 |
|---|---|
| v0 baseline | 5 / 5 / 5 (P1, P2, P3, P8, P12 not caught; P7 → `never`) |
| v1/v2 `pipe` := `pipeStrict` (shim / intrinsic `NoInfer`) | 10 / 10 / 10 (breaks inline→predefined, subtype input, `pipeWithDeps`) |
| v5 remove fallbacks only | 6 / 6 / 6 (11+ steps unsupported, P7 still broken) |
| v6/v7 per-step `F extends …` generics | 12 / 12 / 12 (curried generic utils lose inference) |
| **v13 Changes 1–5 on all four permissive pipes** | **0 / 0 / 0** |
| v14 = v13 + `pipeStrict` / `pipeAsyncStrict` as aliases | **0 / 0 / 0** |
| v15 = v14 + SideEffectStrict as aliases of the *old* `pipeSideEffect` | 60 / 60 / 60 |
| S0 = v14 + `pipeSideEffect` as alias of the *original* `pipeSideEffectStrict` | 48 / 48 / 48 (all are `Equal` expectation changes) |
| `se4` (S1+S2), 4 pipes | 57 / 57 / 57 (expectation changes + `pipeWithDeps`) |
| `se2` (S1+S2+S4+S5), 2 pipes | 67 / 67 / 67 (as above + 2 SideEffect-input regressions) |
| S6 = se2 + generic SideEffect input on effect-free pipelines | 123 / 123 / 123 (every pure function-first hover changes) |
| **Final: unified signature (`research/pipe-soundness/unified.py`) on the 4-pipe model** | **0 / 0 / 0** (repo type-tests incl. `pipe.soundness.type-test.ts`); runtime 386/386 |

Docs-corpus check (every `fp-pack` code sample on the docs site, ~1,460 snippets, compiled against 0.14 and against the final build, ignoring undefined-name noise): 0.14 = 502 errors, final = 357. Every snippet that newly failed was either wrong (sync `pipe` over `fetch`, array `flatten` on a generator, `pipe(range, toArray)(0, 5)`) or relied on the `any` catch-all; all were rewritten. Two remain: one placeholder snippet with undefined identifiers, and the pre-existing stream gap in DC-7. Type-check cost: 126k instantiations vs 214k at 1c645a7 and 258k in 0.14 (TS 5.9).

*Recorded: 2026-10-01 · TypeScript 5.9.3 / 6.0.3 / 7.0.2 · fp-pack 0.14.0 @ fe36dc5*
