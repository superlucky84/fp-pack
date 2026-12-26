import {
  complement, compose, cond, every, evolve, filter, guard, identity, ifElse, isNil, join, map, mapValues, pipe, pipeAsync, pipeSideEffect,
  SideEffect, some, sortBy, take, tap, trim, unless, when,
} from '../../index';

// PC-01 to PC-04: when, unless and ifElse take the type of the value from the place of the call. So a predicate from
// another call, some((post) => ...), knows what it gets, and a predicate for more than the value does not widen it.
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
type Post = { id: string; done?: boolean };
type HasId = { id: string };
type Circle = { kind: 'circle'; r: number };
type Square = { kind: 'square'; side: number };
type Shape = Circle | Square;

declare const posts: Post[];
declare const post: Post;
declare const maybePost: Post | null;
declare const mixed: string | number;
declare const shape: Shape;
declare const textOrList: string | string[];
declare const anything: any;
declare const isText: (value: unknown) => value is string;
declare const isWideText: (value: string | number | object | null) => value is string;
declare const takesAny: (value: any) => boolean;
declare const takesUnknown: (value: unknown) => boolean;
declare const takesId: (value: HasId) => boolean;
declare const isPost: (value: unknown) => value is Post;

// PC-01: the callback of the inner call knows its element, and the result is an array of it. `p` was `unknown` before.
export const made = {
  when: pipe(posts, when(some((p) => p.done === true), map((p) => p.id))),
  unless: pipe(posts, unless(every((p) => p.done === true), filter((p) => !p.done))),
  ifElse: pipe(posts, ifElse(some((p) => p.done === true), map((p) => p.id), () => 0)),
  nextStep: pipe(posts, when(some((p) => p.done === true), sortBy((p) => p.id)), map((p) => p.id)),
  complement: pipe(posts, when(complement(some((p) => p.done === true)), () => null)),
  nested: pipe(posts, when(some((p) => p.done === true), when(every((p) => p.done === true), map((p) => p.id)))),
  tap: pipe(posts, when(some((p) => p.done === true), tap((ps) => ps.length))),
  callback: pipe(posts, when((ps) => ps.length > 1, map((p) => p.id))),
  async: pipeAsync(posts, when(some((p) => p.done === true), map((p) => p.id)), async (v) => v),
  exit: pipeSideEffect(posts, when(some((p) => p.done === true), () => SideEffect.of(() => 1)), map((p) => p.id)),
  values: pipe({ a: posts }, mapValues(when(some((p) => p.done === true), (ps) => ps.length))),
  arrayMap: [posts].map(when(some((p) => p.done === true), map((p) => p.id))),
  arrayIfElse: [posts].map(ifElse(every((p) => p.done === true), (ps) => ps.length, () => '-')),
  promise: Promise.resolve(posts).then(unless(some((p) => p.done === true), () => null)),
};
export type Made = Expect<
  Equal<
    typeof made,
    {
      when: Post[] | string[];
      unless: Post[];
      ifElse: number | string[];
      nextStep: string[];
      complement: Post[] | null;
      nested: Post[] | string[];
      tap: Post[];
      callback: Post[] | string[];
      async: Promise<Post[] | string[]>;
      exit: string[] | SideEffect<number>;
      values: Record<'a', number | Post[]>;
      arrayMap: (Post[] | string[])[];
      arrayIfElse: (string | number)[];
      promise: Promise<Post[] | null>;
    }
  >
>;
// Where the type of the function is written, and with the value as the last argument.
export const declared: (value: Post[]) => Post[] | string[] = when(some((p) => p.done === true), map((p) => p.id));
export const returned = (ps: Post[]): number | Post[] => pipe(ps, when(some((p) => p.done === true), (v) => v.length));
export const valueLast = {
  when: when(some((p) => p.done === true), map((p) => p.id), posts),
  unless: unless(every((p) => p.done === true), filter((p) => !p.done), posts),
  ifElse: ifElse(some((p) => p.done === true), map((p) => p.id), () => 0, posts),
  complement: when(complement((p) => p === null), () => 1, maybePost),
};
export type ValueLast = Expect<
  Equal<typeof valueLast, { when: Post[] | string[]; unless: Post[]; ifElse: number | string[]; complement: number | null }>
>;
export const evolved = [
  evolve({ posts: when(some((p: Post) => p.done === true), map((p) => p.id)) })({ posts }).posts,
  evolve({ posts: unless(some((p: Post) => p.done === true), map((p) => p.id)) })({ posts }).posts,
  evolve({ posts: ifElse(some((p: Post) => p.done === true), map((p) => p.id), () => null) })({ posts }).posts,
];
export type Evolves = Expect<Equal<typeof evolved, (string[] | readonly Post[] | null)[]>>;
export const evolvedLast = evolve({ posts: when(some((p) => p.done === true), filter((p) => !p.done)) }, { posts });
export type EvolvesLast = Expect<Equal<typeof evolvedLast.posts, Post[]>>;

// PC-01: in a function with a type parameter.
export const generic = {
  own: <T,>(xs: T[]) => pipe(xs, when(some((x) => x === null), map((x) => [x]))),
  bounded: <T extends Post>(xs: T[]) => pipe(xs, unless(every((x) => x.done === true), filter((x) => !x.done))),
  returned: <T extends Post>(xs: T[]): T[] => when(some((x) => x.done === true), filter((x) => !x.done), xs),
  passed: <T,>(xs: T[], f: (x: T) => boolean) => pipe(xs, when(some(f), identity)),
};
export const generics = {
  own: generic.own([1]),
  bounded: generic.bounded([post]),
  passed: generic.passed([1], (x) => x > 1),
};
export type Generics = Expect<Equal<typeof generics, { own: number[] | number[][]; bounded: Post[]; passed: number[] }>>;

// PC-02: the wrong use of an element is an error.
// @ts-expect-error Property 'title' does not exist
export const wrongKey = pipe(posts, when(some((p) => p.title === ''), identity));
// @ts-expect-error Argument of type '(value: number[]) => boolean' is not assignable
export const wrongPredicate = pipe(posts, when(some((n: number) => n > 1), identity));
// @ts-expect-error Property 'toFixed' does not exist
export const wrongResult = pipe(posts, when(some((p) => p.done === true), map((p) => p.id)), map((p) => p.toFixed()));

// PC-03: a predicate that takes more than the value. The callback and the result keep the type of the value. Before,
// they had the type of the predicate, `unknown` or `{ id: string }`.
export const wider = {
  unknownWhen: pipe(post, when(takesUnknown, (p) => p.done)),
  unknownUnless: pipe(post, unless(takesUnknown, (p) => ({ ...p, id: '' }))),
  part: pipe(post, when(takesId, (p) => p.done), (v) => v),
  partIfElse: pipe(post, ifElse(takesId, (p) => p.done, (p) => p)),
  partMap: [post].map(unless(takesId, () => null)),
  guard: pipe(post, when(isPost, (p) => ({ ...p, id: '' })), (p) => p.done),
  guardList: pipe([post], map(when(isPost, (p) => ({ ...p, id: '' })))),
};
export type Wider = Expect<
  Equal<
    typeof wider,
    {
      unknownWhen: boolean | Post | undefined;
      unknownUnless: Post;
      part: boolean | Post | undefined;
      partIfElse: boolean | Post | undefined;
      partMap: (Post | null)[];
      guard: boolean | undefined;
      guardList: Post[];
    }
  >
>;
// The same for one that takes `any`, as in guard and cond.
export const untyped = {
  own: pipe(posts, when(takesAny, (ps) => ps.length)),
  same: pipe(posts, unless(takesAny, (ps) => ps)),
  array: pipe(textOrList, when(Array.isArray, (v) => v.length)),
  arrayElse: pipe(textOrList, ifElse(Array.isArray, (v) => v.length, (v) => v)),
  complement: pipe(maybePost, when(complement((p) => p === null), () => 1)),
  arrayMap: [mixed].map(ifElse(isText, (v) => v.length, (v) => v.toFixed())),
  // A value that is `any` stays `any`.
  value: pipe(anything, when((v) => v.ok, (v) => v.id)),
};
export type Untyped = Expect<
  Equal<
    typeof untyped,
    {
      own: number | Post[];
      same: Post[];
      array: string | number;
      arrayElse: string | number;
      complement: number | null;
      arrayMap: (string | number)[];
      value: any;
    }
  >
>;
// @ts-expect-error Property 'size' does not exist
export const untypedMistake = pipe(posts, when(takesAny, (ps) => ps.size));

// PC-04: everything else as before.
export const asBefore = {
  notNil: [maybePost].map(when(complement(isNil), (p) => p.id)),
  promise: Promise.resolve(maybePost).then(unless(isNil, (p) => p.id)),
  members: pipe(shape, when((s) => s.kind === 'circle', (s) => s.r)),
  rest: [shape].map(unless((s) => s.kind === 'circle', (s) => s.side)),
  // The value says what T is, and not the annotation of a callback for more than that.
  annotated: [post].map(when((p) => p.done === true, (v: Post | null) => [v])),
  annotatedTrue: [post].map(ifElse((p) => p.done === true, (v: Post | null) => (v ? 1 : 0), (v) => v)),
  annotatedFalse: [post].map(ifElse((p) => p.done === true, (v) => v, (v: Post | null) => (v ? 1 : 0))),
  saved: when(isText, (v) => v.length),
  savedTap: [
    when(complement(isNil), tap(() => {}))(maybePost),
    unless(complement(isNil), tap(() => {}))(maybePost),
    ifElse(complement(isNil), tap(() => {}), identity)(maybePost),
  ],
  savedList: when(some((p: Post) => p.done === true), map((p) => p.id)),
  savedAny: when(takesAny, (v) => v),
  savedArray: ifElse(Array.isArray, () => 1, () => 2),
  // For a value that is `any` the predicate says what it is.
  anyWhen: pipe(anything, when(takesUnknown, () => 1)),
  anyUnless: pipe(anything, unless(takesUnknown, () => 1)),
  anyIfElse: pipe(anything, ifElse(takesUnknown, (v) => [v], () => 1)),
  // In a function with a type parameter too.
  generic: (<T extends Post>(x: T) => pipe(x, when(takesUnknown, () => 1)))(post),
  explicit: when<Post, string>((p) => p.done === true, (p) => p.id),
  explicitIfElse: ifElse<Post, string, number>((p) => p.done === true, (p) => p.id, () => 0),
  explicitInPipe: pipe(posts, when<Post[], string>(some((p) => p.done === true), (ps) => ps[0].id)),
};
export type AsBefore = Expect<
  Equal<
    typeof asBefore,
    {
      notNil: (string | null)[];
      promise: Promise<string | null>;
      members: number | Square;
      rest: (number | Circle)[];
      annotated: (Post | (Post | null)[])[];
      annotatedTrue: (0 | 1 | Post)[];
      annotatedFalse: (0 | 1 | Post)[];
      saved: (value: unknown) => unknown;
      savedTap: (Post | null)[];
      savedList: (value: readonly Post[]) => string[] | readonly Post[];
      savedAny: (value: unknown) => unknown;
      savedArray: (value: any) => number;
      anyWhen: unknown;
      anyUnless: unknown;
      anyIfElse: number | unknown[];
      generic: Post | number;
      explicit: (value: Post) => string | Post;
      explicitIfElse: (value: Post) => string | number;
      explicitInPipe: string | Post[];
    }
  >
>;
// PC-04: the first function of compose takes what it took before, and a literal of a callback fits the function
// that gets it.
export const composed = {
  unless: compose(trim, unless(isText, String)),
  text: compose((v: 'a' | 'b') => v, when((v) => v === 'b', () => 'a')),
  object: compose((v: Shape) => v.kind, when((v) => v.kind === 'circle', () => ({ kind: 'square', side: 1 }))),
  tuple: compose((v: [string, number]) => v[0], when(() => true, () => ['b', 2])),
  list: compose(join(','), ifElse(some((p: Post) => p.done === true), map((p) => p.id), () => ['x'])),
};
export const composedResults = {
  unless: composed.unless(1),
  text: composed.text('a'),
  object: composed.object(shape),
  tuple: composed.tuple(['a', 1]),
  list: composed.list(posts),
};
export type Composed = Expect<
  Equal<typeof composedResults, { unless: string; text: 'a' | 'b'; object: 'circle' | 'square'; tuple: string; list: string }>
>;
export const composedInputs: ((value: unknown) => string)[] = [composed.unless];

// Known limits, as before. Nothing in front of the predicate says what the elements are there.
// @ts-expect-error 'p' is of type 'unknown'
export const savedUntyped = when(some((p) => p.done === true), () => 1);
// @ts-expect-error 'p' is of type 'unknown'
export const oneByOne = pipe(posts, when(some((p) => p.done === true))(() => 1));
// @ts-expect-error 'p' is of type 'unknown'
export const composeEnd = compose(join(','), ifElse(some((p) => p.done === true), () => ['a'], () => ['b']));
export const evolvedInPipe = pipe({ posts }, evolve({ posts: when(some((p) => p.done === true), () => 1) }));
export const evolvedPlain = pipe({ posts }, evolve({ posts: filter((p) => p.done === true) }));
// #36. Infer the whole list before reading its element type.
declare const lists: string[] | number[];
declare const wide: (v: unknown) => v is string | null;
declare const nullable: (number | null)[];
export const arrayChoices = {
  mapped: pipe(lists, map((x) => [x])),
  direct: map((x) => [x], lists),
  filtered: pipe(lists, filter((x) => x !== '')),
  narrowed: pipe(lists, filter((x) => typeof x === 'string')),
  wide: pipe(lists, filter(wide)),
  wideDirect: filter(wide, lists),
  taken: pipe(lists, take(1)),
  directTake: take(1, lists),
  explicit: take(1)<string>(['a']),
  afterUnless: pipe(nullable, unless(some((x) => x === null), map((x) => String(x))), map((x) => [x])),
};
export type ArrayChoices = Expect<Equal<typeof arrayChoices, {
  mapped: (string | number)[][];
  direct: (string | number)[][];
  filtered: (string | number)[];
  narrowed: string[];
  wide: string[];
  wideDirect: string[];
  taken: (string | number)[];
  directTake: (string | number)[];
  explicit: string[];
  afterUnless: (string | number | null)[][];
}>>;
// @ts-expect-error The list may contain numbers.
export const notOnlyText = pipe(lists, map((x) => x.toUpperCase()));
export const unionOfArrays = <T,>(xs: T[]) => pipe(xs, unless((v) => v.length > 1, map((y) => [y])), map((y) => [y]));
export const unionOfArraysMade = <T,>(xs: T[]) => pipe(xs, unless(some((y) => y === null), map((y) => [y])), map((y) => [y]));
// In a branch that no value reaches the value keeps its type. Before, the guard said what the value is here: a string.
// @ts-expect-error Argument of type '(str: string) => string' is not assignable
export const neverText = pipe(shape, ifElse(complement(isWideText), () => '', identity), trim);
// @ts-expect-error With the value as the last argument, as before.
export const neverTextLast = trim(ifElse(complement(isWideText), () => '', identity, shape));

// The same in guard and cond, which read such a predicate since 0.20.0.
export const others = {
  guard: pipe(posts, guard(some((p) => p.done === true), [])),
  cond: pipe(posts, cond([[some((p) => p.done === true), (ps) => ps.length], [() => true, () => 0]])),
};
export type Others = Expect<Equal<typeof others, { guard: Post[]; cond: number | undefined }>>;

const checked = asBefore.savedAny(post);
// @ts-expect-error The predicate alone does not establish a Post.
checked.titel;
export const annotatedCheck: Post | string = when(takesAny, (v: Post) => v.id)(post);

// #30 and #34. Check both the body of the generic function and its instantiated result.
declare const missing: <V>(value: V) => value is Extract<V, null | undefined>;
export const genericSteps = <T extends HasId>(x: T, d: T, y: T | null) => ({
  when: pipe(x, when(takesUnknown, (v) => v), (v) => v.id),
  unless: pipe(x, unless(takesUnknown, (v) => v), (v) => v.id),
  ifElse: pipe(x, ifElse(takesUnknown, (v) => v.id, (v) => v.id)),
  guard: pipe(x, guard(takesUnknown, d), (v) => v.id),
  boxed: pipe(y, unless(missing, (v) => [v]), (v) => v),
});
export const stepsForPost = genericSteps(post, post, maybePost);
export type GenericSteps = Expect<Equal<typeof stepsForPost, {
  when: string; unless: string; ifElse: string; guard: string; boxed: Post[] | null;
}>>;

// #38. A named callback must still accept every value that can reach it.
declare const maybeText: string | null;
export const namedSteps = {
  when: pipe(maybeText, when((v) => v !== null, trim)),
  ifElse: pipe(maybeText, ifElse((v) => v !== null, trim, () => '')),
  opposite: pipe(maybeText, when(complement(isNil), trim)),
  literal: pipe(maybeText, when((v) => v === 'a', (v: string) => v.length)),
};
export type NamedSteps = Expect<Equal<typeof namedSteps, {
  when: string | null; ifElse: string; opposite: string | null; literal: number | string | null;
}>>;
// @ts-expect-error A plain predicate does not exclude null.
pipe(maybeText, when(() => true, trim));
// @ts-expect-error Other strings can also reach the false branch.
pipe(maybeText, ifElse((v) => v === 'a', trim, (v: null) => v));

// #39 and #40. Context reaches nested calls and errors point to the incompatible predicate.
export const evolvedList = pipe({ posts }, evolve({ posts: when(some((p) => !!p.done), map((p) => p.id)) }));
export type EvolvedList = Expect<Equal<typeof evolvedList.posts, Post[] | string[]>>;
export type EvolvedPlain = Expect<Equal<typeof evolvedPlain.posts, Post[]>>;
export type EvolvedConditional = Expect<Equal<typeof evolvedInPipe.posts, Post[] | number>>;
pipe(posts, when(
  // @ts-expect-error The predicate accepts numbers but the pipeline supplies posts.
  some((n: number) => n > 1),
  (ps) => ps
));

const savedIdentity = map(<T,>(x: T) => x);
const savedBox = map(<T,>(x: T) => [x]);
export const mappedNumbers: number[] = savedIdentity([1, 2]);
export const boxedNumbers: number[][] = savedBox([1, 2]);
