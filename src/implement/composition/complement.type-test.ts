// What complement keeps of a type guard: CPL-01 to CPL-05 and CPL-07 in REQUIREMENTS.md.
import {
  complement, every, filter, find, guard, ifElse, isEmpty, isNil, map, partition, pipe, pipeAsync, pipeSideEffect, some, unless, when, SideEffect,
} from '../../index';
import * as stream from '../../stream/index';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

type Post = { id: string; title: string; done: boolean };
type Admin = Post & { role: 'admin' };
type Circle = { kind: 'circle'; r: number };
type Square = { kind: 'square'; side: number };
type Shape = Circle | Square;
type Status = 'draft' | 'live' | 'gone';
type Email = string & { email: true };

declare const post: Post;
declare const posts: Post[];
declare const maybePost: Post | null;
declare const maybePosts: (Post | null | undefined)[];
declare const maybeName: string | null | undefined;
declare const shape: Shape;
declare const shapes: Shape[];
declare const statuses: Status[];
declare const anything: any;
declare const something: unknown;

declare const isCircle: (value: Shape) => value is Circle;
declare const isAdmin: (value: Post) => value is Admin;
declare const isEmail: (value: string) => value is Email;
declare const isString: (value: unknown) => value is string;
declare const isNull: (value: unknown) => value is null;
declare const isMissing: <T>(value: T | null | undefined) => value is null | undefined;
declare const isPost: (value: unknown) => value is Post;
declare const isPresent: <T>(value: T) => value is NonNullable<T>;
declare const isDefined: <T>(value: T | null | undefined) => value is T;
declare const isAnything: (value: any) => value is any;
declare const isUndefined: <T>(value: T) => value is Extract<T, undefined>;
declare const isNullOf: <T>(value: T) => value is T & null;
declare const isSet: <T>(value: T | undefined) => value is T;
// Takes a callback and says nothing about its value, as `some` and `every` do.
declare const by: <T>(test: (value: T) => boolean) => (value: T) => boolean;
declare const isMissingUnknown: (value: unknown) => value is null | undefined;
declare const isTextOrMissing: (value: unknown) => value is string | null | undefined;
declare const isUnknownAny: (value: unknown) => value is any;

const notNil = complement(isNil);
const notCircle = complement(isCircle);
const notAdmin = complement(isAdmin);

// CPL-01: the elements after complement(isNil) are not null, without an annotation.
export const elements = {
  pipe: pipe(maybePosts, filter(complement(isNil)), map((v) => v.id)),
  filter: pipe(maybePosts, filter(complement(isNil))),
  saved: pipe(maybePosts, filter(notNil)),
  valueLast: filter(complement(isNil), maybePosts),
  curried: filter(notNil)(maybePosts),
  native: maybePosts.filter(notNil),
  nativeInline: maybePosts.filter(complement(isNil)),
  find: pipe(maybePosts, find(complement(isNil))),
  partition: pipe(maybePosts, partition(complement(isNil))),
  ownMissing: pipe(maybePosts, filter(complement(isMissing))),
  ownUnknown: pipe(maybePosts, filter(complement(isMissingUnknown))),
  onlyUndefined: pipe(maybePosts, filter(complement((v) => v === undefined))),
  onlyNull: maybePosts.filter(complement((v) => v === null)),
  any: pipe([anything], filter(complement(isNil)), map((v) => v.id)),
  unknown: pipe([something], filter(complement(isNil))),
};
export type Elements = Expect<
  Equal<
    typeof elements,
    {
      pipe: string[];
      filter: Post[];
      saved: Post[];
      valueLast: Post[];
      curried: Post[];
      native: Post[];
      nativeInline: Post[];
      find: Post | undefined;
      partition: [Post[], (null | undefined)[]];
      ownMissing: Post[];
      ownUnknown: Post[];
      onlyUndefined: (Post | null)[];
      onlyNull: (Post | undefined)[];
      any: any[];
      unknown: {}[];
    }
  >
>;

// CPL-02: when, unless and ifElse know both sides. The same for the two ways to write such a guard yourself.
export const helpers = {
  when: pipe(maybePost, when(complement(isNil), (v) => v.id)),
  whenNext: pipe(maybePost, when(notNil, (v) => v.id), (v) => v),
  whenSame: pipe(maybePost, when(notNil, (v) => v)),
  whenAnnotated: pipe(maybePost, when(notNil, (v: Post) => v.id)),
  whenLast: when(notNil, (v) => v.id, maybePost),
  whenOwn: pipe(maybePost, when(isPresent, (v) => v.id)),
  whenDefined: pipe(maybePost, when(isDefined, (v) => v.id)),
  whenDefinedLast: when(isDefined, (v) => v.id, maybePost),
  whenDefinedSaved: when(isDefined, (v: Post) => v.id),
  whenAsync: pipeAsync(maybePost, when(notNil, async (v) => v.id), (v) => v),
  unless: pipe(maybeName, unless(complement(isNil), (v) => [v])),
  unlessDefault: pipe(maybeName, unless(notNil, () => 'anon'), (v) => v.length),
  unlessLast: unless(notNil, () => 0, maybePost),
  unlessOwn: pipe(maybeName, unless(isPresent, (v) => [v])),
  unlessDefined: pipe(maybeName, unless(isDefined, (v) => [v]), (v) => v),
  unlessStop: pipeSideEffect(maybePost, unless(notNil, () => SideEffect.of(() => 404)), (v) => v.id),
  ifElse: pipe(maybePost, ifElse(complement(isNil), (v) => v.id, (v) => [v])),
  ifElseLast: ifElse(notNil, (v) => v.id, (v) => [v], maybePost),
  ifElseDefined: ifElse(isDefined, (v) => v.id, (v) => [v], maybePost),
  neverNull: pipe(post, unless(notNil, (v) => v.id)),
  neverNullDefined: pipe(post, unless(isDefined, (v) => [v])),
  neverNullIfElse: pipe(post, ifElse(notNil, (v) => v.id, (v) => v.done)),
  // The parameter of the guard has an `undefined` that the value has not.
  neverUnset: pipe(post, unless(isSet, (v) => [v.id])),
  neverUnsetIfElse: ifElse(isSet, (v) => v.id, (v) => [v.id], post),
  notAGuard: unless(isAnything, () => 0, maybePost),
};
export type Helpers = Expect<
  Equal<
    typeof helpers,
    {
      when: string | null;
      whenNext: string | null;
      whenSame: Post | null;
      whenAnnotated: string | null;
      whenLast: string | null;
      whenOwn: string | null;
      whenDefined: string | null;
      whenDefinedLast: string | null;
      whenDefinedSaved: (value: Post) => string;
      whenAsync: Promise<string | null>;
      unless: string | (null | undefined)[];
      unlessDefault: number;
      unlessLast: number | Post;
      unlessOwn: string | (null | undefined)[];
      unlessDefined: string | (null | undefined)[];
      unlessStop: string | SideEffect<number>;
      ifElse: string | null[];
      ifElseLast: string | null[];
      ifElseDefined: string | null[];
      neverNull: string | Post;
      neverNullDefined: Post | Post[];
      neverNullIfElse: string | boolean;
      neverUnset: Post | string[];
      neverUnsetIfElse: string | string[];
      notAGuard: number | Post | null;
    }
  >
>;

// The type that is expected of the result does not decide the type of the value.
declare const size: string | number;
export const expected: string = pipe(maybeName, unless(complement(isNil), () => 'anon'));
export const expectedSaved: (value: string | null) => string = unless(notNil, () => 'anon');
export const expectedOwn: string = pipe(maybeName, unless(isPresent, () => 'anon'));
export const expectedPlain: string = pipe(size, unless((v) => typeof v === 'string', (v) => `${v}`));
export const expectedNil: null = pipe(maybePost, unless(isNil, () => null));
export const expectedWhen: string | null = pipe(maybePost, when(complement(isNil), (v) => v.id));
export const expectedIfElse: string = pipe(maybePost, ifElse(complement(isNil), (v) => v.id, () => ''));

// CPL-01/CPL-02 inside a function with a type parameter, and for its callers.
const generic = {
  filter: <T,>(xs: (T | null)[]): T[] => xs.filter(complement(isNil)),
  pipe: <T extends Post>(xs: (T | null)[]) => pipe(xs, filter(complement(isNil)), map((v) => v.id)),
  when: <T extends Post>(x: T | null) => pipe(x, when(complement(isNil), (v) => v.id), (v) => v),
  whenKey: <T extends Post, K extends keyof T>(x: T | null, key: K) => pipe(x, when(notNil, (v) => v[key]), (v) => v),
  whenLast: <T extends Post>(x: T | null) => when(notNil, (v) => v.id, x),
  unless: <T,>(x: T | null | undefined) => pipe(x, unless(complement(isNil), (v) => [v]), (v) => v),
  unlessDefault: <T extends Post>(x: T | null) => pipe(x, unless(notNil, () => 0), (v) => v),
  ifElse: <T extends Post, K extends keyof T>(x: T | null, key: K) => pipe(x, ifElse(notNil, (v) => v[key], (v) => v), (v) => v),
  neverNull: <T extends Post>(x: T) => pipe(x, unless(notNil, (v) => v.id), (v) => v),
  own: <T extends Post>(x: T | null) => pipe(x, unless(isPresent, () => 0), (v) => v),
  // Not of complement: a callback in place that compares with null keeps the rest of the value.
  compare: <T extends Post>(x: T | null) => unless((v) => v == null, (v) => v.id, x),
};
export const genericResults = {
  filter: generic.filter(maybePosts),
  pipe: generic.pipe([maybePost]),
  when: generic.when(maybePost),
  whenKey: generic.whenKey(maybePost, 'done'),
  whenLast: generic.whenLast(maybePost),
  unless: generic.unless(maybeName),
  unlessDefault: generic.unlessDefault(maybePost),
  ifElse: generic.ifElse(maybePost, 'done'),
  neverNull: generic.neverNull(post),
  own: generic.own(maybePost),
  compare: generic.compare(maybePost),
};
export type GenericResults = Expect<
  Equal<
    typeof genericResults,
    {
      filter: (Post | undefined)[];
      pipe: string[];
      when: string | null;
      whenKey: boolean | null;
      whenLast: string | null;
      unless: string | (null | undefined)[];
      unlessDefault: number | Post;
      ifElse: boolean | null;
      neverNull: string | Post;
      own: number | Post;
      compare: string | null;
    }
  >
>;

// Known limit, as in 0.18.0: of the two ways to write such a guard yourself, only the one with NonNullable is
// accepted here together with a callback that uses the value.
export const genericDefined = <T extends Post>(x: T | null) =>
  // @ts-expect-error 'v' is possibly 'null'
  pipe(x, when(isDefined, (v) => v.id), (v) => v);
// Known limit, as in 0.18.0: a guard with only `undefined` in its parameter.
declare const unsetPost: Post | undefined;
// @ts-expect-error '(value: undefined) => ...' is not assignable
export const unset = pipe(unsetPost, unless(isSet, (v) => [v]));
export const unsetDefault = pipe(unsetPost, unless(isSet, () => post), (v) => v.id);

// CPL-03: a guard that takes whole members out of a union leaves the others.
export const members = {
  saved: notCircle,
  filter: pipe(shapes, filter(notCircle), map((v) => v.side)),
  ifElse: pipe(shape, ifElse(notCircle, (v) => v.side, (v) => v.r)),
  status: pipe(statuses, filter(complement((v) => v === 'draft'))),
  annotated: complement((v: Status) => v === 'draft'),
  ownNull: complement((v: Post | null): v is null => v === null),
  nil: complement((v: string | null | undefined) => v == null),
  second: complement((v: Shape, index: number): v is Circle => index >= 0 && v.kind === 'circle'),
  index: shapes.filter(complement((v, index): v is Circle => index >= 0 && v.kind === 'circle')),
};
export type Members = Expect<
  Equal<
    typeof members,
    {
      saved: (value: Shape) => value is Square;
      filter: number[];
      ifElse: number;
      status: ('live' | 'gone')[];
      annotated: (value: Status) => value is 'live' | 'gone';
      ownNull: (value: Post | null) => value is Post;
      nil: (value: string | null | undefined) => value is string;
      second: (value: Shape, index: number) => value is Square;
      index: Square[];
    }
  >
>;
export const area = (value: Shape) => (notCircle(value) ? value.side : value.r);
export const nameOf = (value: string | null | undefined) => (notNil(value) ? value.length : value);
export type NameOf = Expect<Equal<ReturnType<typeof nameOf>, number | null | undefined>>;

// CPL-04: no guard where the rest has no type. TypeScript would leave `never` for the admins, and every one
// of these lines would stop compiling.
export const partOfMember = {
  admin: notAdmin,
  email: complement(isEmail),
  string: complement(isString),
  null: complement(isNull),
  array: complement(Array.isArray),
  anything: complement(isAnything),
  unknownAny: complement(isUnknownAny),
  textOrMissing: complement(isTextOrMissing),
  // A guard for the whole value, here to find broken entries: nothing is left for the type.
  whole: filter(complement(isPost), posts),
  wholeNative: posts.filter(complement(isPost)),
  // The rest can still be null, and there is no value to say so.
  undefined: complement(isUndefined),
  nullOf: complement(isNullOf),
  draft: complement((v: string) => v === 'draft'),
};
export type PartOfMember = Expect<
  Equal<
    typeof partOfMember,
    {
      admin: (value: Post) => boolean;
      email: (value: string) => boolean;
      string: (value: unknown) => boolean;
      null: (value: unknown) => boolean;
      array: (arg: any) => boolean;
      anything: (value: any) => boolean;
      unknownAny: (value: unknown) => boolean;
      textOrMissing: (value: unknown) => boolean;
      whole: Post[];
      wholeNative: Post[];
      undefined: <T>(value: T) => boolean;
      nullOf: <T>(value: T) => boolean;
      draft: (value: string) => boolean;
    }
  >
>;
export const titleOfAdmin = (value: Post) => (notAdmin(value) ? '' : value.title);
export const isNobody = (value: unknown): value is never => value === isNobody;
export const nobody = (value: unknown) => (complement(isNobody)(value) ? 0 : value);
export type Nobody = Expect<Equal<ReturnType<typeof nobody>, unknown>>;
export const lengthOfString = (value: any) => (complement(isString)(value) ? 0 : value.length);

// CPL-05: everything else as before. A callback in place gets its parameter from the pipe, and the predicate
// can have any number of parameters.
export const others = {
  callback: pipe(posts, filter(complement((v) => v.done))),
  callbackNull: pipe(maybePosts, filter(complement((v) => v === null || v?.done === true))),
  callbackIndex: posts.filter(complement((v, index) => v.done && index > 0)),
  callbackLast: filter(complement((v) => v.done), posts),
  // A callback inside of another call.
  nestedSome: pipe([posts], filter(complement(some((v) => v.done)))),
  nestedEvery: [posts].filter(complement(every((v) => v.done))),
  nestedOwn: pipe(posts, find(complement(by((v) => v.done)))),
  nestedNull: pipe(maybePosts, filter(complement(by((v) => v === null)))),
  nestedTwice: pipe(posts, filter(complement(complement((v) => v.done)))),
  // Nothing says what `v` is here. It is `any`, as before, and not `unknown`.
  callbackInWhen: pipe(post, when(complement((v) => v.done), (v) => v.id)),
  callbackInGuard: pipe(post, guard(complement((v) => v.done), post)),
  contextual: ((): ((value: Post) => boolean) => complement((v) => v.done))(),
  two: complement((a: number, b: number) => a > b),
  twoCalled: complement((a: number, b: number) => a > b, 1, 2),
  explicit: complement<[number]>((v) => v > 1),
  called: complement(isNil, maybePost),
  untyped: complement(anything),
  untypedFilter: pipe(maybePosts, filter(complement(anything))),
  isEmpty: pipe([posts], filter(complement(isEmpty))),
  some: complement(some((v: Post) => v.done)),
  guard: pipe(maybeName, guard(complement(isNil), 'anon')),
  twice: pipe(maybePosts, filter(complement(notNil))),
};
export type Others = Expect<
  Equal<
    typeof others,
    {
      callback: Post[];
      callbackNull: (Post | null | undefined)[];
      callbackIndex: Post[];
      callbackLast: Post[];
      nestedSome: (readonly Post[])[];
      nestedEvery: Post[][];
      nestedOwn: Post | undefined;
      nestedNull: (Post | null | undefined)[];
      nestedTwice: Post[];
      callbackInWhen: any;
      callbackInGuard: Post;
      contextual: (value: Post) => boolean;
      two: (a: number, b: number) => boolean;
      twoCalled: boolean;
      explicit: (args_0: number) => boolean;
      called: boolean;
      untyped: (...args: any[]) => boolean;
      untypedFilter: (Post | null | undefined)[];
      isEmpty: Post[][];
      some: (arr: readonly Post[]) => boolean;
      guard: string | null | undefined;
      twice: (Post | null | undefined)[];
    }
  >
>;
// @ts-expect-error not a predicate
export const notAPredicate = complement(something);
// @ts-expect-error not a predicate
export const alsoNotAPredicate = complement('draft');
// @ts-expect-error a callback inside of another call is checked
export const wrongInside = pipe([posts], filter(complement(some((v) => v.dome))));

// CPL-07: a guard can take more than the value. The type of the value decides what is left.
declare const isText: (value: string | number | null) => value is string;
declare const isNumeric: (value: string | number | null) => value is number | null;
declare const isMaybeCircle: (value: Shape | null) => value is Circle;
declare const isObject: (value: unknown) => value is object;
declare const hasDone: (value: unknown) => value is { done: boolean };
declare const mixed: (string | number)[];
declare const literals: ('a' | 'b' | 5)[];
declare const postsAndTexts: (Post | string)[];
declare const ids: { id: string }[];
declare const isLetterA: (value: string | null) => value is 'a' | null;
declare const hasIdOrIsText: (value: unknown) => value is { id: string } | string;
declare const squares: Square[];
declare const either: string[] | number[];
type Page = { url: string };
declare const postsAndPages: (Post | Page)[];
declare const isMaybePost: (value: Post | Page | null) => value is Post;
declare const textAndNumber: [string, number];
declare const circlesAndIds: (Circle | { id: string; n: number })[];
export const wide = {
  filter: filter(complement(isText), mixed),
  find: find(complement(isText), mixed),
  partition: partition(complement(isText), mixed),
  when: when(complement(isText), (v) => [v], mixed[0]),
  unless: unless(complement(isText), (v) => [v], mixed[0]),
  ifElse: ifElse(complement(isText), (v) => [v], (v) => ({ v }), mixed[0]),
  every: every(complement(isText), mixed) ? mixed[0] : null,
  object: when(complement(isMaybeCircle), (v) => v.side, shape),
  members: filter(complement(isMaybePost), postsAndPages),
  // The guard says `string`. The value says which texts.
  literals: filter(complement(isNumeric), literals),
  literalsWhen: when(complement(isNumeric), (v) => [v], literals[0]),
  // The same for a guard without complement.
  own: filter(isNumeric, mixed),
  ownWhen: when(isNumeric, (v) => [v], mixed[0]),
  ownObject: filter(isObject, postsAndTexts),
  ownRest: partition(isText, literals),
  // Neither type contains the other.
  ownOther: filter(hasDone, ids),
  ownOtherText: filter(hasDone, [] as (string | { id: string })[]),
  ownOtherUnion: filter(hasIdOrIsText, circlesAndIds),
  // The guard is the narrower one.
  ownNarrower: filter(isLetterA, [] as string[]),
  // Nothing in common: the guard decides, as before.
  ownNone: filter(isCircle, squares),
  // An array of one type or of another, and a tuple.
  eitherFilter: filter(isString, either),
  eitherFind: find(isString, either),
  eitherPartition: partition(isString, either),
  tuple: partition(isText, textAndNumber),
  // In a stream also inside of a pipe, where T is known from the value.
  streamFilter: pipe(mixed, stream.filter(complement(isText)), stream.toArray),
  streamFind: pipe(literals, stream.find(complement(isNumeric))),
  streamTakeWhile: pipe(shapes, stream.takeWhile(complement(isMaybeCircle)), stream.toArray),
};
export type Wide = Expect<
  Equal<
    typeof wide,
    {
      filter: number[];
      find: number | undefined;
      partition: [number[], string[]];
      when: string | number[];
      unless: number | string[];
      ifElse: number[] | { v: string };
      every: number | null;
      object: number | Circle;
      members: Page[];
      literals: ('a' | 'b')[];
      literalsWhen: 5 | ('a' | 'b')[];
      own: number[];
      ownWhen: string | number[];
      ownObject: Post[];
      ownRest: [('a' | 'b')[], 5[]];
      ownOther: ({ id: string } & { done: boolean })[];
      ownOtherText: ({ id: string } & { done: boolean })[];
      ownOtherUnion: ({ id: string; n: number } | (Circle & { id: string }))[];
      ownNarrower: 'a'[];
      ownNone: Circle[];
      eitherFilter: string[];
      eitherFind: string | undefined;
      eitherPartition: [string[], (string | number)[]];
      tuple: [string[], number[]];
      streamFilter: Promise<number[]>;
      streamFind: 'a' | 'b' | undefined;
      streamTakeWhile: Promise<Square[]>;
    }
  >
>;
// The results fit the type of the value.
export const wideFilter: (string | number)[] = filter(complement(isText), mixed);
export const wideIfElse: string | number = ifElse(complement(isText), (v) => v, (v) => v, mixed[0]);
export const wideLiterals: ('a' | 'b' | 5)[] = filter(complement(isNumeric), literals);
// In a function with a type parameter the guard decides, at once and for its callers.
export const wideGeneric = {
  filter: <T extends Shape>(xs: T[]) => filter(isCircle, xs),
  partition: <T extends Shape>(xs: T[]) => partition(isCircle, xs),
  list: <A extends Shape[]>(xs: A) => find(isMaybeCircle, xs),
  present: <T,>(xs: (T | null)[]) => filter(complement(isNil), xs),
  own: <T, S extends T>(xs: readonly T[], is: (value: T) => value is S): S[] => filter(is, xs),
};
export type WideGeneric = Expect<
  Equal<
    typeof wideGeneric,
    {
      filter: <T extends Shape>(xs: T[]) => Circle[];
      partition: <T extends Shape>(xs: T[]) => [Circle[], Square[]];
      list: <A extends Shape[]>(xs: A) => Circle | undefined;
      present: <T>(xs: (T | null)[]) => ((T | null) & {})[];
      own: <T, S extends T>(xs: readonly T[], is: (value: T) => value is S) => S[];
    }
  >
>;
// Known limit: there the member that the value cannot have stays in the type.
export const wideGenericResult = <T extends string | number>(xs: T[]): (string | number)[] =>
  // @ts-expect-error (number | null)[]
  filter(complement(isText), xs);
// Known limit of 0.18.0: so it does in a pipe, where T comes from the guard.
export const wideInPipe = pipe(mixed, filter(complement(isText)));
export type WideInPipe = Expect<Equal<typeof wideInPipe, (number | null)[]>>;
// Known limit: and in a stream of one kind of array or another.
export const wideEither = pipe(either, stream.takeWhile(complement(isText)), stream.toArray);
export type WideEither = Expect<Equal<typeof wideEither, Promise<(number | null)[]>>>;

// A parameter that can be left out can still be left out.
declare const isUnset: (value?: string) => value is undefined;
declare const isUnsetAt: (value?: string, index?: number) => value is undefined;
export const optional = { guard: complement(isUnset), two: complement(isUnsetAt), called: complement(isUnset)() };
export type Optional = Expect<
  Equal<
    typeof optional,
    {
      guard: (value?: string) => value is string;
      two: (value?: string, index?: number) => value is string;
      called: boolean;
    }
  >
>;
