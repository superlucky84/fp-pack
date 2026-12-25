import {
  complement, compose, evolve, filter, find, partition, isNil, map, pipe, pipeAsync, pipeSideEffect, SideEffect, some, takeWhile, unless, when,
} from '../../index';

// TW-01 to TW-04: takeWhile reads a type guard, like filter. Every element that it takes has passed the predicate.
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
type Post = { id: string; done: boolean };
type HasId = { id: string };
type Circle = { kind: 'circle'; r: number };
type Square = { kind: 'square'; side: number };
type Shape = Circle | Square;

declare const posts: Post[];
declare const maybePosts: (Post | null)[];
declare const maybePost: Post | null;
declare const shapes: readonly Shape[];
declare const mixed: (string | number)[];
declare const literals: ('a' | 'b' | 5)[];
declare const postsAndTexts: (Post | string)[];
declare const listsAndTexts: (string | string[])[];
declare const isPost: (value: unknown) => value is Post;
declare const isObject: (value: unknown) => value is object;
declare const isText: (value: unknown) => value is string;
declare const isMaybeText: (value: string | number | null) => value is string;
declare const isDefined: <V>(value: V | undefined) => value is V;
declare const by: <X>(test: (value: X) => boolean) => (value: X) => boolean;

// TW-01: in a pipe, with the value as the last argument, one argument at a time, saved, and as a callback.
export const taken = {
  pipe: pipe(maybePosts, takeWhile(complement(isNil)), map((post) => post.id)),
  inline: pipe(maybePosts, takeWhile((post) => post !== null)),
  last: takeWhile(complement(isNil), maybePosts),
  inlineLast: takeWhile((post) => post !== null, maybePosts),
  one: takeWhile(isPost)(maybePosts),
  // Before, the elements were `unknown`, the type that the guard takes.
  unknownGuard: pipe(maybePosts, takeWhile(isPost), map((post) => post.done)),
  members: pipe(shapes, takeWhile((shape) => shape.kind === 'circle'), map((circle) => circle.r)),
  others: pipe(shapes, takeWhile(complement((shape) => shape.kind === 'circle'))),
  callback: [maybePosts].map(takeWhile(complement(isNil))),
  promise: Promise.resolve(maybePosts).then(takeWhile(isPost)),
  async: pipeAsync(maybePosts, takeWhile(isPost), (list) => list),
  sideEffect: pipeSideEffect(maybePosts, when((list) => list.length === 0, () => SideEffect.of(() => 'empty' as const)), takeWhile(isPost)),
  composed: compose(map((post: Post) => post.id), takeWhile(isPost))(maybePosts),
  inWhen: pipe(maybePosts, unless((list) => list.length === 0, takeWhile(isPost))),
  inEvolve: evolve({ list: takeWhile(isPost) }, { list: maybePosts }).list,
  ownGeneric: takeWhile(isDefined, [] as (Post | undefined)[]),
};
export type Taken = Expect<
  Equal<
    typeof taken,
    {
      pipe: string[]; inline: Post[]; last: Post[]; inlineLast: Post[]; one: Post[]; unknownGuard: boolean[]; members: number[];
      others: Square[]; callback: Post[][]; promise: Promise<Post[]>; async: Promise<Post[]>;
      sideEffect: Post[] | SideEffect<'empty'>; composed: string[]; inWhen: (Post | null)[]; inEvolve: (Post | null)[]; ownGeneric: Post[];
    }
  >
>;
export const takePosts = takeWhile(isPost);
export type TakePosts = Expect<Equal<typeof takePosts, (arr: readonly unknown[]) => Post[]>>;

// TW-02: a guard that takes more than the value gives what the two have in common, as in filter.
export const wide = {
  text: takeWhile(isMaybeText, mixed),
  literals: takeWhile(isMaybeText, literals),
  rest: takeWhile(complement(isMaybeText), mixed),
  object: takeWhile(isObject, postsAndTexts),
  // Array.isArray preserves the known array member.
  array: takeWhile(Array.isArray, listsAndTexts),
};
export const wideInFilter = {
  text: filter(isMaybeText, mixed),
  literals: filter(isMaybeText, literals),
  rest: filter(complement(isMaybeText), mixed),
  object: filter(isObject, postsAndTexts),
  array: filter(Array.isArray, listsAndTexts),
};
export type Wide = Expect<
  Equal<typeof wide, { text: string[]; literals: ('a' | 'b')[]; rest: number[]; object: Post[]; array: string[][] }>
>;
export type WideAsInFilter = Expect<Equal<typeof wide, typeof wideInFilter>>;

// TW-01: in a function with a type parameter.
export const generic = {
  present: <T,>(xs: (T | null)[]) => takeWhile(complement(isNil), xs),
  inPipe: <T extends Post>(xs: (T | null)[]) => pipe(xs, takeWhile(complement(isNil)), map((post) => post.id)),
  own: <T, S extends T>(xs: readonly T[], is: (value: T) => value is S): S[] => takeWhile(is, xs),
  plain: <T,>(xs: T[], test: (value: T) => boolean): T[] => takeWhile(test, xs),
  plainInPipe: <T extends HasId>(xs: T[]): T[] => pipe(xs, takeWhile((value) => value.id !== '')),
};
export type Generic = Expect<
  Equal<
    typeof generic,
    {
      present: <T>(xs: (T | null)[]) => NonNullable<T>[];
      inPipe: <T extends Post>(xs: (T | null)[]) => string[];
      own: <T, S extends T>(xs: readonly T[], is: (value: T) => value is S) => S[];
      plain: <T>(xs: T[], test: (value: T) => boolean) => T[];
      plainInPipe: <T extends HasId>(xs: T[]) => T[];
    }
  >
>;

// TW-03: a predicate that is no guard gives what it did, and so do explicit type arguments.
export const plain = {
  pipe: pipe(posts, takeWhile((post) => post.done)),
  last: takeWhile((post) => post.done, posts),
  saved: takeWhile((post: Post) => post.done),
  complement: pipe(posts, takeWhile(complement((post) => post.done))),
  made: pipe(posts, takeWhile(by((post) => post.done))),
  nested: pipe([posts], takeWhile(some((post) => post.done))),
  explicit: takeWhile<string | number>((value) => value !== '', mixed),
  explicitSaved: takeWhile<string | number>((value) => value !== ''),
};
export type Plain = Expect<
  Equal<
    typeof plain,
    {
      pipe: Post[]; last: Post[]; saved: (arr: readonly Post[]) => Post[]; complement: Post[]; made: Post[]; nested: (readonly Post[])[];
      explicit: (string | number)[]; explicitSaved: (arr: readonly (string | number)[]) => (string | number)[];
    }
  >
>;

// TW-04: what a guard has ruled out is an error now.
const open = takeWhile(complement(isNil), maybePosts);
// @ts-expect-error Argument of type 'null' is not assignable
open.push(null);
// @ts-expect-error No overload matches this call: the whole list has a null.
open.concat(maybePosts);
// @ts-expect-error Argument of type 'Post | null' is not assignable
open.includes(maybePost);
// @ts-expect-error Argument of type 'Post | null' is not assignable
open.indexOf(maybePost);
export const joined: (Post | null)[] = [...open, ...maybePosts];
export const declared: (Post | null)[] = takeWhile(complement(isNil), maybePosts);
declared.push(null);
declared.concat(maybePosts).includes(maybePost);
declared.indexOf(maybePost);
// @ts-expect-error Property 'side' does not exist on type 'Circle'
export const wrongMember = pipe(shapes, takeWhile((shape) => shape.kind === 'circle'), map((circle) => circle.side));
export const neverTrue: never[] = takeWhile(isText, posts);
export const neverT = <T,>(xs: T[]): T[] => takeWhile(isText, xs);
// @ts-expect-error Property 'nope' does not exist on type 'Post'
export const wrongProperty = pipe(posts, takeWhile((post) => post.nope));

// Both direct calls and pipes intersect the guard with the actual input (#32, #33).
declare const isTextOrNull: (v: string | number | null) => v is string | null;
declare const numbersAndLists: (number | number[])[];
const narrowed = {
  text: pipe(mixed, filter(isTextOrNull)),
  leading: pipe(mixed, takeWhile(isTextOrNull)),
  first: pipe(mixed, find(isTextOrNull)),
  parts: pipe(mixed, partition(isTextOrNull)),
  arrays: pipe(numbersAndLists, filter(Array.isArray)),
  direct: takeWhile(Array.isArray, numbersAndLists),
  found: find(Array.isArray, numbersAndLists),
  split: pipe(numbersAndLists, partition(Array.isArray)),
  impossible: filter(isText, posts),
};
export type Narrowed = Expect<Equal<typeof narrowed, {
  text: string[]; leading: string[]; first: string | undefined; parts: [string[], number[]];
  arrays: number[][]; direct: number[][]; found: number[] | undefined; split: [number[][], number[]];
  impossible: never[];
}>>;
// @ts-expect-error The inner element is a number.
narrowed.arrays[0][0].titel;
export const onlyText = <T,>(xs: T[]): T[] => filter(isText, xs);

// A prefix and a suffix can hold at the same time, e.g. 'az'.
type StartsA = `a${string}`;
type EndsZ = `${string}z`;
const words: StartsA[] = ['az'];
const endsZ = (s: string): s is EndsZ => s.endsWith('z');
const matchingWords = filter(endsZ, words);
const firstWord = pipe(words, find(endsZ));
const wordGroups = partition(endsZ, words);
const prefixWords = takeWhile(endsZ, words);
export type WordMatches = [
  Expect<Equal<typeof matchingWords, (StartsA & EndsZ)[]>>,
  Expect<Equal<typeof firstWord, (StartsA & EndsZ) | undefined>>,
  Expect<Equal<typeof wordGroups[0], (StartsA & EndsZ)[]>>,
  Expect<Equal<typeof prefixWords, (StartsA & EndsZ)[]>>,
];
// @ts-expect-error 'az' is a possible result.
export const numericWords: number[] = matchingWords;

// A string can implement a structural type without being an object.
const objectsOnly = (v: unknown): v is object =>
  v !== null && (typeof v === 'object' || typeof v === 'function');
type Sized = { length: number };
const sized: (Sized | null)[] = ['foo', null];
const others = partition(objectsOnly, sized)[1];
export type SizedRest = Expect<Equal<typeof others, (Sized | null)[]>>;
// @ts-expect-error 'foo' is still in the remainder.
export const nullsOnly: null[] = others;

export const arrayMembers = <T,>(xs: T[]): T[] => filter(Array.isArray, xs);
export const arrayPrefix = <T,>(xs: T[]): T[] => pipe(xs, takeWhile(Array.isArray));

// A guard can refine an existing property on a primitive.
const hasLengthThree = (v: unknown): v is { length: 3 } =>
  (v as { length?: unknown } | null)?.length === 3;
const shortWords = filter(hasLengthThree, ['foo', 'hi']);
export type ShortWords = Expect<Equal<typeof shortWords, (string & { length: 3 })[]>>;
// @ts-expect-error The match 'foo' cannot be used as a number.
export const numericShortWords: number[] = shortWords;
type BrandedId = string & { readonly __brand: 'Id' };
declare const idsOrNull: (BrandedId | null)[];
const idRest = partition(objectsOnly, idsOrNull)[1];
const shortRest = partition(objectsOnly, shortWords)[1];
export type PrimitiveRests = [
  Expect<Equal<typeof idRest, (BrandedId | null)[]>>,
  Expect<Equal<typeof shortRest, typeof shortWords>>,
];

// String indices can be written as either 0 or '0'.
const hasFirst = (v: unknown): v is { '0': string } =>
  typeof (v as { '0'?: unknown } | null)?.[0] === 'string';
const nonEmptyWords = filter(hasFirst, ['a', '']);
export type IndexedWords = Expect<Equal<typeof nonEmptyWords, (string & { '0': string })[]>>;
