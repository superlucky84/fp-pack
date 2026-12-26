import {
  complement, compose, cond, every, filter, guard, identity, ifElse, isEmpty, isNil, isType, map, pipe, pipeAsync, pipeSideEffect, prop, some, tap, trim, unless, when,
} from '../../index';

// GC-01 to GC-05: guard and cond use what a type guard says about the value.
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
type Post = { id: string; title: string };
type Page = { url: string };
type Circle = { kind: 'circle'; r: number };
type Square = { kind: 'square'; side: number };
type Line = { kind: 'line' };
type Shape = Circle | Square | Line;
type Brand = string & { readonly brand: unique symbol };

declare const maybeName: string | null;
declare const maybePost: Post | null;
declare const maybePosts: (Post | null)[];
declare const missing: Post | null | undefined;
declare const status: 'draft' | 'live' | null;
declare const mixed: string | number;
declare const shape: Shape;
declare const text: string;
declare const post: Post;
declare const either: Post | Page;
declare const anything: any;
declare const unknownValue: unknown;
declare const isText: (value: unknown) => value is string;
declare const isWideText: (value: string | number | boolean | null) => value is string;
declare const isObject: (value: unknown) => value is object;
declare const isPost: (value: unknown) => value is Post;
declare const isBrand: (value: string) => value is Brand;
declare const isCircle: (value: Shape) => value is Circle;
declare const isPresent: <T>(value: T) => value is NonNullable<T>;
declare const isDefined: <T>(value: T | undefined) => value is T;
declare const check: (value: string | null) => boolean;
declare const takesAny: (value: any) => boolean;
const notNil = complement(isNil);

// GC-01, GC-03: the value that passed, or the default.
export const guards = {
  pipe: pipe(maybeName, guard(complement(isNil), 'anon')),
  nextStep: pipe(maybeName, guard(complement(isNil), 'anon'), (v) => v.length),
  valueLast: guard(complement(isNil), 'anon', maybeName),
  callback: pipe(maybeName, guard((v) => v !== null, 'anon')),
  annotated: guard((v: string | null) => v !== null, 'anon')(maybeName),
  saved: pipe(maybeName, guard(notNil, 'anon')),
  own: pipe(maybePost, guard(isPresent, post)),
  onlyUndefined: pipe(missing, guard(isDefined, post)),
  members: pipe(shape, guard((v) => v.kind === 'circle', { kind: 'circle', r: 0 })),
  otherDefault: pipe(shape, guard(isCircle, { kind: 'line' })),
  status: pipe(status, guard(complement(isNil), 'draft')),
  list: maybePosts.map(guard(complement(isNil), post)),
  mapped: pipe(maybePosts, map(guard(complement(isNil), post)), map((v) => v.title)),
  oneByOne: guard(complement(isNil))('anon')(maybeName),
  async: pipeAsync(maybeName, guard(complement(isNil), 'anon'), async (v) => v.length),
  exit: pipeSideEffect(maybeName, guard(complement(isNil), 'anon'), (v) => v.length),
  // The value and not the wider type of the guard.
  wide: pipe(either, guard(isPost, post)),
  wideMember: pipe(mixed, guard(isWideText, 'none')),
  object: pipe(either, guard(isObject, post)),
  array: guard(Array.isArray, ['none'], text as string | string[]),
  brand: pipe(text, guard(isBrand, text)),
  never: guard(isText, 0, 1 as number),
};
export type Guards = Expect<
  Equal<
    typeof guards,
    {
      pipe: string;
      nextStep: number;
      valueLast: string;
      callback: string;
      annotated: string;
      saved: string;
      own: Post;
      onlyUndefined: Post | null;
      members: Circle;
      otherDefault: Circle | Line;
      status: 'draft' | 'live';
      list: Post[];
      mapped: string[];
      oneByOne: string;
      async: Promise<number>;
      exit: number;
      wide: Post;
      wideMember: string;
      object: Post | Page;
      array: string[];
      brand: string;
      never: number;
    }
  >
>;

// GC-01: saved without a type. The type of the value comes with the value.
export const orAnon = guard(complement(isNil), 'anon');
export const orAnonText = guard(isText, 'anon');
export const orList = guard(Array.isArray, 'none');
export const saved = { name: orAnon(maybeName), number: orAnon(1 as number | null), text: orAnonText(mixed), list: orList(text as string | string[]) };
export type Saved = Expect<
  Equal<typeof saved, { name: string; number: string | number; text: string; list: string | ((string | string[]) & readonly unknown[]) }>
>;
export const declared: (name: string | null) => string = guard((v) => v !== null, 'anon');
export const inFunction = (name: string | null): string => guard((v) => v !== null, 'anon', name);

// GC-05: without a type guard, and with a default that says nothing, the value keeps its type.
export const guardsAsBefore = {
  plain: pipe(maybeName, guard((v) => v !== '' && v !== 'x', null)),
  untyped: pipe(maybeName, guard(check, 'anon')),
  empty: pipe([1], guard(complement(isEmpty), [0])),
  explicit: guard<number, number>((n) => n > 0, 0, 1),
  explicitSaved: guard<number | null, number>((n) => n !== null, 0),
  explicitAny: guard<any, any>((v) => v.ok, null, 1),
  anyDefault: guard((v) => v !== null, anything, maybeName),
  anyValue: guard((v) => v.ok, null, anything),
  type: pipe(text, guard(isType('string'), 'x')),
  literal: guard((n: number) => n > 0, 0, 5),
  literalCallback: guard((v) => v.id !== '', { id: '' }, { id: 'a' }),
};
export type GuardsAsBefore = Expect<
  Equal<
    typeof guardsAsBefore,
    {
      plain: string | null;
      untyped: string | null;
      empty: number[];
      explicit: number;
      explicitSaved: (value: number | null) => number | null;
      explicitAny: any;
      anyDefault: string | null;
      anyValue: any;
      type: string;
      literal: number;
      literalCallback: { id: string };
    }
  >
>;
// @ts-expect-error A default must fit the type of the value.
export const guardOther = pipe(maybeName, guard(complement(isNil), 0));

// GC-02: each branch gets what its guard accepts, and what the branches before it leave.
export const conds = {
  rest: pipe(maybePost, cond([[isNil, () => 'none'], [() => true, (p) => p.title]])),
  first: pipe(maybePost, cond([[(p) => p !== null, (p) => p.title], [() => true, (p) => p]])),
  notNil: pipe(maybePost, cond([[notNil, (p) => p.title], [() => true, (p) => p]])),
  onlyNull: pipe(missing, cond([[(p) => p === null, () => 0], [() => true, (p) => p]])),
  predicateOfLater: pipe(maybePost, cond([[isNil, () => 'none'], [(p) => p.title === '', () => 'empty'], [() => true, (p) => p.title]])),
  members: pipe(
    shape,
    cond([
      [(s) => s.kind === 'circle', (s) => s],
      [(s) => s.kind === 'square', (s) => [s]],
      [() => true, (s) => ({ s })],
    ])
  ),
  plainBetween: pipe(maybePost, cond([[isNil, () => 0], [(p) => p.id === '1', (p) => p.id], [() => true, (p) => p.title]])),
  own: pipe(mixed, cond([[isText, (v) => v.length], [() => true, (v) => v.toFixed()]])),
  wide: pipe(mixed, cond([[isWideText, (v) => [v]], [() => true, (v) => v]])),
  object: pipe(text as string | Post | null, cond([[isObject, (v) => v], [() => true, (v) => [v]]])),
  list: pipe(maybePosts, map(cond([[isNil, () => ''], [() => true, (p) => p.title]]))),
  method: maybePosts.map(cond([[isNil, () => ''], [() => true, (p) => p.title]])),
  async: pipeAsync(maybePost, cond([[isNil, () => ''], [() => true, async (p) => p.title]])),
  exit: pipeSideEffect(maybePost, cond([[isNil, () => ''], [() => true, (p) => p.title]]), (v) => v),
  one: pipe(maybePost, cond([[isNil, () => 'none']])),
  // GC-DC-11: a generic guard that is not the first.
  nilSecond: pipe(maybeName, cond([[(v) => v === 'a', () => 0], [isNil, (v) => [v]], [() => true, (v) => v.length]])),
  nilAfterGuard: pipe(text as string | Post | null, cond([[isText, () => 0], [isNil, () => 0], [() => true, (v) => v]])),
  notNilSecond: pipe(missing, cond([[(v) => v === undefined, () => 0], [notNil, (v) => v.title], [() => true, (v) => v]])),
  definedSecond: pipe(missing, cond([[() => false, () => 0], [isDefined, (v) => [v]], [() => true, (v) => v]])),
};
export type Conds = Expect<
  Equal<
    typeof conds,
    {
      rest: string | undefined;
      first: string | null | undefined;
      notNil: string | null | undefined;
      onlyNull: number | Post | undefined;
      predicateOfLater: string | undefined;
      members: Circle | Square[] | { s: Line } | undefined;
      plainBetween: string | number | undefined;
      own: string | number | undefined;
      wide: number | string[] | undefined;
      object: Post | (string | null)[] | undefined;
      list: (string | undefined)[];
      method: (string | undefined)[];
      async: Promise<string | undefined>;
      exit: string | undefined;
      one: string | undefined;
      nilSecond: number | null[] | undefined;
      nilAfterGuard: number | Post | undefined;
      notNilSecond: string | number | null | undefined;
      definedSecond: number | (Post | null)[] | undefined;
    }
  >
>;

// GC-01, GC-02, GC-04: every kind of guard, for a value that it takes a part of, and `any` on either side.
declare const isNumber: (value: unknown) => value is number;
declare const isNull: (value: unknown) => value is null;
declare const isUndefined: (value: unknown) => value is undefined;
declare const notNull: <V>(value: V | null) => value is V;
declare const notUndefined: <V>(value: V | undefined) => value is V;
declare const isAnything: (value: unknown) => value is any;
type Draft = { id: string; title?: string; state: 'on' | 'off' };
declare const draft: Draft;
declare const isTitled: (value: Draft) => value is Draft & { title: string };
declare const note: { id: string; title?: string };
declare const isTitledNote: (value: typeof note) => value is { id: string; title: string };
declare const door: { open: true; id: string } | { open: false; id: string };
declare const anyDoor: { open: boolean; id: string };
declare const isOpen: (value: typeof door) => value is { open: true; id: string };
declare const anyThing: unknown;
declare const settings: { size?: number; name?: string };
declare const isSized: (value: typeof settings) => value is typeof settings & { size: number };
declare const shapes: Shape[];
declare const words: (string | number)[];
// GC-01: what follows can use the default as it could use the value: optional properties, and helpers for lists.
export const guardDefaults = {
  optional: pipe(draft, guard(isTitled, { id: 'x', state: 'on' }), (v) => v.title),
  whole: pipe(draft, guard(isTitled, { id: 'x', state: 'on' })),
  weak: pipe(settings, guard(isSized, {}), (v) => v.size),
  weakWhole: pipe(settings, guard(isSized, {})),
  noteWhole: pipe(note, guard(isTitledNote, { id: 'x' })),
  weakPart: pipe(settings, guard(isSized, { size: 1 }), (v) => v.name),
  notOfUnknown: guard(isPost, { one: 1 }, anyThing),
  listOfUnknown: guard(isPost, ['a'], anyThing),
  // {open: boolean} fits the two members together and neither of them.
  noMember: pipe(door, guard(isOpen, anyDoor)),
  sameList: pipe(shapes, guard(every(isCircle), shapes), map((v) => v.kind)),
  otherList: pipe(words, guard(every(isText), [1]), map((v) => String(v))),
  emptyList: pipe(shapes, guard(every(isCircle), []), map((v) => v.r)),
  listOrNull: pipe(shapes as Shape[] | null, guard((v) => v === null || v.every(isCircle), shapes)),
};
export type GuardDefaults = Expect<
  Equal<
    typeof guardDefaults,
    {
      optional: string | undefined;
      whole: (Draft & { title: string }) | ({ id: string; state: 'on' } & Pick<Draft, 'title'>);
      weak: number | undefined;
      weakWhole: { size?: number; name?: string };
      noteWhole: { id: string; title?: string };
      weakPart: string | undefined;
      notOfUnknown: Post | { one: number };
      listOfUnknown: Post | string[];
      noMember: { open: boolean; id: string };
      sameList: Shape['kind'][];
      otherList: string[];
      emptyList: number[];
      listOrNull: Shape[] | null;
    }
  >
>;
declare const hasId: (value: unknown) => value is { id: string };
declare const isLetterA: (value: unknown) => value is 'a';
declare const both: string | null | undefined;
declare const postOrOne: Post | { one: 1 };
export const guardKinds = {
  isNull: pipe(both, guard(isNull, 'x')),
  isUndefined: pipe(both, guard(isUndefined, 'x')),
  notNull: pipe(both, guard(notNull, 'x')),
  notUndefined: pipe(both, guard(notUndefined, 'x')),
  part: pipe(postOrOne, guard(hasId, { one: 1 as const })),
  array: pipe(text, guard(Array.isArray, 'x')),
  arrayOrNull: pipe(maybeName, guard(Array.isArray, null)),
  partOther: pipe(postOrOne, guard(hasId, post)),
  savedIsNull: guard(isNull, 0)(both),
  savedIsUndefined: guard(isUndefined, 0)(both),
  savedNotNull: guard(notNull, 0)(both),
  savedNotUndefined: guard(notUndefined, 0)(both),
  savedAnything: guard(isAnything, 0)(both),
  anyValue: guard(isText, 'x', anything),
  anyValueOther: guard(isNumber, 'x', anything),
  anyList: [anything].map(guard(isText, 'x')),
  explicitFirst: guard<number | null, number>((n) => n !== null),
  explicitAnyFirst: guard<any, any>(check),
  explicitAnyTwo: guard<any, any>(check, anything),
};
export type GuardKinds = Expect<
  Equal<
    typeof guardKinds,
    {
      isNull: string | null;
      isUndefined: string | undefined;
      notNull: string | undefined;
      notUndefined: string | null;
      part: Post | { one: 1 };
      array: string;
      arrayOrNull: (string & readonly unknown[]) | null;
      partOther: Post | ({ one: 1 } & { id: string });
      savedIsNull: number | null;
      savedIsUndefined: number | undefined;
      savedNotNull: string | number | undefined;
      savedNotUndefined: string | number | null;
      savedAnything: any;
      anyValue: string;
      anyValueOther: string | number;
      anyList: string[];
      explicitFirst: (defaultValue: number) => (value: number | null) => number | null;
      explicitAnyFirst: (defaultValue: any) => (value: any) => any;
      explicitAnyTwo: (value: any) => any;
    }
  >
>;
export const condKinds = {
  isNull: pipe(both, cond([[isNull, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  isUndefined: pipe(both, cond([[isUndefined, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  notNull: pipe(both, cond([[notNull, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  notUndefined: pipe(both, cond([[notUndefined, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  part: pipe(postOrOne, cond([[hasId, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  array: pipe(text, cond([[Array.isArray, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  letter: pipe(maybeName, cond([[isLetterA, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  anything: pipe(mixed, cond([[isAnything, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  anyValue: pipe(anything, cond([[isText, (yes) => ({ yes })], [() => true, (no) => ({ no })]])),
  unreached: pipe(text, cond([[isNumber, (yes) => ({ yes })], [isText, (no) => ({ no })], [() => true, (rest) => ({ rest })]])),
  unreachedNil: pipe(text, cond([[isNil, (yes) => ({ yes })], [notNil, (no) => ({ no })], [() => true, (rest) => ({ rest })]])),
  annotatedYes: cond([[isPost, (p: Post) => p.id]]),
  explicitResults: cond<string, [string, number]>([[(v) => v !== '', (v) => v], [() => true, () => 1]]),
  explicitLiterals: cond<string, 'a' | 'b'>([[(v) => v !== '', () => 'a'], [() => true, () => 'b']]),
  explicitObjects: cond<Post, Post>([[(p) => p.id === '', (p) => ({ ...p, id: '1' })], [() => true, (p) => p]]),
  explicitTuples: cond<string, [number, string]>([[(v) => v !== '', () => [1, 'a']], [() => true, () => [2, 'b']]]),
};
export type CondKinds = Expect<
  Equal<
    typeof condKinds,
    {
      isNull: { yes: null } | { no: string | undefined } | undefined;
      isUndefined: { yes: undefined } | { no: string | null } | undefined;
      notNull: { yes: string | undefined } | { no: null } | undefined;
      notUndefined: { yes: string | null } | { no: undefined } | undefined;
      part: { yes: Post | ({ one: 1 } & { id: string }) } | { no: { one: 1 } } | undefined;
      array: { yes: string & readonly unknown[] } | { no: string } | undefined;
      letter: { yes: 'a' } | { no: string | null } | undefined;
      anything: { yes: any } | { no: string | number } | undefined;
      anyValue: { yes: string } | { no: any } | undefined;
      unreached: { yes: string } | { no: string } | { rest: string } | undefined;
      unreachedNil: { yes: string } | { no: string } | { rest: string } | undefined;
      annotatedYes: (value: unknown) => string | undefined;
      explicitResults: (value: string) => string | number | undefined;
      explicitLiterals: (value: string) => 'a' | 'b' | undefined;
      explicitObjects: (value: Post) => Post | undefined;
      explicitTuples: (value: string) => [number, string] | undefined;
    }
  >
>;

// GC-04: a branch that no value reaches has the value and not `never`, and a guard for objects leaves the texts of
// an unknown value.
export const unreached = {
  all: pipe(mixed, cond([[isText, () => 0], [(v) => typeof v === 'number', () => 0], [() => true, (v) => [v]]])),
  neverNull: pipe(post, cond([[isNil, () => 0], [() => true, (v) => v]])),
  neverText: pipe(post, cond([[(v) => v.id === '1', () => 0], [isNil, (v) => [v]], [() => true, (v) => v]])),
  text: pipe(unknownValue, cond([[isNil, () => 0], [isObject, () => 1], [() => true, (v) => [v]]])),
  textOrNull: pipe(unknownValue, cond([[(v) => v === undefined, () => 0], [isObject, () => 1], [() => true, (v) => [v]]])),
};
export type Unreached = Expect<
  Equal<
    typeof unreached,
    {
      all: number | number[] | undefined;
      neverNull: number | Post | undefined;
      neverText: number | Post | Post[] | undefined;
      text: number | {}[] | undefined;
      textOrNull: number | ({} | null)[] | undefined;
    }
  >
>;

// GC-02, GC-DC-4: a predicate written as a callback gets what every branch before it leaves, also when these are
// callbacks too and none of the branches uses its value.
export const afterCallbacks: (value: string | undefined) => 'a' | 'b' | undefined = cond([
  [(v) => v === undefined, () => 'a'],
  [isText, () => 'b'],
  [(v) => v !== 'x', () => 'b'],
]);
export const afterTypeof: (value: string | number) => 'a' | 'b' | undefined = cond([
  [(v) => typeof v === 'number', () => 'a'],
  [isText, () => 'b'],
  [(v) => v != null, () => 'b'],
]);
declare const four: string | number | boolean | null;
export const predicates = {
  first: pipe(four, cond([[(v) => v === null, () => 0], [isText, () => 0], [(v) => typeof v === 'number' || v, () => 0]])),
  second: pipe(four, cond([[isText, () => 0], [(v) => v === null, () => 0], [(v) => typeof v === 'number' || v, () => 0]])),
  third: pipe(four, cond([[isNil, () => 0], [(v) => typeof v === 'boolean', () => 0], [isText, () => 0], [(v) => v > 1, () => 0]])),
};
export type Predicates = Expect<Equal<typeof predicates, { first: number | undefined; second: number | undefined; third: number | undefined }>>;

// GC-05, GC-DC-14: a callback or a predicate that another function makes, such as map((p) => ...) or some((p) => ...).
// The function inside gets its type before the predicates of the list are known: that of the value, if not more.
declare const posts: Post[];
declare const noPosts: Post[] | null;
declare const all: <T>(...checks: ((value: T) => boolean)[]) => (value: T) => boolean;
declare const isDraft: (value: Post) => boolean;
export const madeCallbacks = {
  map: pipe(posts, cond([[(ps) => ps.length > 1, map((p) => p.title)], [() => true, () => 'none']])),
  mapLater: pipe(posts, cond([[isEmpty, () => 'none'], [() => true, map((p) => p.title)]])),
  mapRest: pipe(noPosts, cond([[isNil, () => 'none'], [() => true, map((p) => p.title)]])),
  filter: pipe(posts, cond([[(ps) => ps.length > 1, filter((p) => p.id === '1')], [() => true, (ps) => ps]])),
  tap: pipe(post, cond([[(p) => p.id === '1', tap((p) => void p.title)], [() => true, () => 0]])),
  when: pipe(post, cond([[(p) => p.id === '1', when((p) => p.title === '', () => 0)], [() => true, () => 'x']])),
  ifElse: pipe(post, cond([[(p) => p.id === '1', ifElse((p) => p.title === '', () => 0, (p) => p.title)], [() => true, () => 1]])),
  guard: pipe(post, cond([[(p) => p.id === '1', guard((p) => p.title !== '', post)], [() => true, () => 1]])),
  cond: pipe(post, cond([[(p) => p.id === '1', cond([[(p) => p.title === '', (p) => [p.id]]])], [() => true, () => 1]])),
  condLater: pipe(post, cond([[isDraft, () => 1], [(p) => p.id === '1', cond([[(p) => p.title === '', (p) => [p.id]]])]])),
  pipe: pipe(posts, cond([[(ps) => ps.length > 1, pipe(filter((p: Post) => p.id === '1'), map((p) => p.title))], [() => true, () => 1]])),
  prop: pipe(post, cond([[(p) => p.id === '1', prop('title')], [() => true, prop('id')]]), (v) => v),
  propRest: pipe(maybePost, cond([[isNil, () => 0], [() => true, prop('title')]])),
  saved: cond([[(ps: Post[]) => ps.length > 1, map((p) => p.title)], [() => true, () => 'none']]),
  savedLater: cond([[(ps: Post[]) => ps.length > 1, () => 'one'], [() => true, map((p) => p.title)]]),
  declared: ((): ((p: Post) => string | undefined) => cond([[isDraft, ifElse((p) => p.title === '', () => 'x', (p) => p.title)]]))(),
};
export type MadeCallbacks = Expect<
  Equal<
    typeof madeCallbacks,
    {
      map: string | string[] | undefined;
      mapLater: string | string[] | undefined;
      mapRest: string | string[] | undefined;
      filter: Post[] | undefined;
      tap: number | Post | undefined;
      when: string | number | Post | undefined;
      ifElse: string | number | undefined;
      guard: number | Post | undefined;
      cond: number | string[] | undefined;
      condLater: number | string[] | undefined;
      pipe: number | string[] | undefined;
      prop: string | undefined;
      propRest: string | number | undefined;
      saved: (value: Post[]) => string | string[] | undefined;
      savedLater: (value: Post[]) => string | string[] | undefined;
      declared: (p: Post) => string | undefined;
    }
  >
>;
export const madePredicates = {
  guard: pipe(posts, guard(some((p) => p.id === '1'), posts)),
  guardValue: guard(some((p) => p.id === '1'), posts, posts),
  guardList: [posts].map(guard(every((p) => p.id === '1'), posts)),
  guardOwn: pipe(post, guard(all((p) => p.id === '1', isDraft), post)),
  first: pipe(posts, cond([[some((p) => p.id === '1'), (ps) => ps.length], [() => true, () => 'none']])),
  later: pipe(posts, cond([[isEmpty, () => 'none'], [every((p) => p.id === '1'), (ps) => ps.length], [() => true, () => 'x']])),
  rest: pipe(noPosts, cond([[isNil, () => 'none'], [some((p) => p.id === '1'), (ps) => ps.length], [() => true, (ps) => ps]])),
  beforeMade: pipe(posts, cond([[some((p) => p.id === '1'), map((p) => p.id)], [every((p) => p.id === '2'), map((p) => [p.id])]])),
  afterCallback: pipe(post, cond([[(p) => p.id === '1', () => 0], [all((p) => p.title === '', isDraft), (p) => p.id], [() => true, () => 'x']])),
};
export type MadePredicates = Expect<
  Equal<
    typeof madePredicates,
    {
      guard: Post[];
      guardValue: Post[];
      guardList: Post[][];
      guardOwn: Post;
      first: string | number | undefined;
      later: string | number | undefined;
      rest: string | number | Post[] | undefined;
      beforeMade: string[] | string[][] | undefined;
      afterCallback: string | number | undefined;
    }
  >
>;

// GC-DC-15: in compose nothing says what the value is, only what the next function wants from guard.
declare const trimText: (value: string) => string;
declare const kindOf: <T extends { kind: unknown }>(value: T) => T['kind'];
export const composed = {
  negated: compose(trimText, guard(complement(isNil), 'x')),
  callback: compose(trimText, guard((v) => v.startsWith('a'), 'x')),
  number: compose((v: number) => v + 1, guard((v) => v > 1, 0)),
  list: compose(map((v: Post) => v.id), guard(complement(isEmpty), [])),
  oneByOne: compose(trimText, guard((v: string) => v !== '')('x')),
  annotated: compose(trimText, guard((v: string | null) => v !== null, 'x')),
  made: compose(map((v: Post) => v.id), guard(some((v) => v.id === '1'), posts)),
  madeOwn: compose((v: Post) => v.id, guard(all((v) => v.id === '1', isDraft), post)),
  generic: compose(kindOf, guard(isCircle, shape)),
  called: compose(trimText, guard((v) => v !== '', 'x'))(text),
  inside: <T>(d: T) => compose((v: T | null) => [v], guard((v: T | null) => v !== null, d)),
};
export type Composed = Expect<
  Equal<
    typeof composed,
    {
      negated: (value: string) => string;
      callback: (value: string) => string;
      number: (value: number) => number;
      list: (value: readonly Post[]) => string[];
      oneByOne: (value: string) => string;
      annotated: (value: string | null) => string;
      made: (value: readonly Post[]) => string[];
      madeOwn: (value: Post) => string;
      generic: (value: Shape) => Shape['kind'];
      called: string;
      inside: <T>(d: T) => (value: T | null) => (T | null)[];
    }
  >
>;

// GC-DC-5: long lists. From the seventeenth branch on each gets what the sixteenth leaves.
const no = (_value: string | number | null) => false;
export const sixteen = pipe(
  text as string | number | null,
  cond([
    [isNil, () => 0], [no, () => 1], [no, () => 2], [no, () => 3], [no, () => 4], [no, () => 5], [no, () => 6],
    [no, () => 7], [no, () => 8], [no, () => 9], [no, () => 10], [no, () => 11], [no, () => 12],
    [isText, (v) => v.length], [(v) => v > 1, (v) => [v]], [() => true, (v) => ({ v })],
  ])
);
export type Sixteen = Expect<Equal<typeof sixteen, number | number[] | { v: number } | undefined>>;
export const eighteen = pipe(
  text as string | number | null,
  cond([
    [isNil, () => 0], [no, () => 1], [no, () => 2], [no, () => 3], [no, () => 4], [no, () => 5], [no, () => 6],
    [no, () => 7], [no, () => 8], [no, () => 9], [no, () => 10], [no, () => 11], [no, () => 12], [no, () => 13],
    [no, () => 14], [isText, (v) => [v]], [(v) => v > 1, (v) => [v]], [(v) => v < 0, (v) => ({ v })],
  ])
);
export const annotatedTail = pipe(
  text as string | number,
  cond([
    [no, () => 0], [no, () => 1], [no, () => 2], [no, () => 3], [no, () => 4], [no, () => 5], [no, () => 6],
    [no, () => 7], [no, () => 8], [no, () => 9], [no, () => 10], [no, () => 11], [no, () => 12], [no, () => 13],
    [isText, () => 14], [(v) => v > 1, () => 15], [(v: string | number | null) => v === 1, (v: string | number | null) => [v]],
    [() => true, (v) => v.toFixed()],
  ])
);
export type AnnotatedTail = Expect<Equal<typeof annotatedTail, string | number | (string | number | null)[] | undefined>>;
export type Eighteen = Expect<Equal<typeof eighteen, number | string[] | number[] | { v: number } | undefined>>;
declare const unknowns: [(v: string) => boolean, (v: string) => unknown][];
export const longSpread = pipe(
  text,
  cond([
    [no, () => 0], [no, () => 1], [no, () => 2], [no, () => 3], [no, () => 4], [no, () => 5], [no, () => 6],
    [no, () => 7], [no, () => 8], [no, () => 9], [no, () => 10], [no, () => 11], [no, () => 12], [no, () => 13],
    [no, () => 14], [no, () => 15], ...unknowns,
  ])
);
export type LongSpread = Expect<Equal<typeof longSpread, unknown>>;
export const longDeclared: (value: string) => 'a' | 'b' | undefined = cond([
  [no, () => 'a'], [no, () => 'a'], [no, () => 'a'], [no, () => 'a'], [no, () => 'a'], [no, () => 'a'],
  [no, () => 'a'], [no, () => 'a'], [no, () => 'a'], [no, () => 'a'], [no, () => 'a'], [no, () => 'a'],
  [no, () => 'a'], [no, () => 'a'], [no, () => 'a'], [no, () => 'a'], [no, () => 'b'], [() => true, () => 'a'],
]);
export const longNil = pipe(
  text,
  cond([
    [no, (v) => v], [no, (v) => v], [no, (v) => v], [no, (v) => v], [no, (v) => v], [no, (v) => v], [no, (v) => v],
    [no, (v) => v], [no, (v) => v], [no, (v) => v], [isNil, (v) => v.length], [() => true, (v) => v.length],
  ])
);
export type LongNil = Expect<Equal<typeof longNil, string | number | undefined>>;

// GC-05: calls that say less, or say it in another way.
const pairs: [(n: number) => boolean, (n: number) => string][] = [];
export const condsAsBefore = {
  explicit: cond<number, string>([[(n) => n > 1, () => 'many'], [() => true, () => 'one']]),
  variable: cond(pairs),
  spread: cond([[(n: number) => n > 1, () => 'many'], ...pairs]),
  annotated: cond([[(n: number) => n > 1, (n) => n], [() => true, () => 'one']]),
  annotatedGuard: cond([[(p: Post | null) => p === null, () => 'none'], [() => true, (p) => p.title]]),
  annotatedCallback: pipe(maybePost, cond([[isNil, () => 'none'], [() => true, (p: Post | null) => p]])),
  plain: pipe(mixed, cond([[(v) => v === 'a' && text === 'b', (v) => v], [() => true, (v) => [v]]])),
  any: pipe(anything, cond([[isNil, () => 0], [() => true, (v) => v]])),
};
export type CondsAsBefore = Expect<
  Equal<
    typeof condsAsBefore,
    {
      explicit: (value: number) => string | undefined;
      variable: (value: number) => string | undefined;
      spread: (value: number) => string | undefined;
      annotated: (value: number) => string | number | undefined;
      annotatedGuard: (value: Post | null) => string | undefined;
      annotatedCallback: string | Post | null | undefined;
      plain: string | number | (string | number)[] | undefined;
      any: any;
    }
  >
>;
export const label: (value: Post | null) => 'none' | 'some' | undefined = cond([[isNil, () => 'none'], [() => true, () => 'some']]);
export const labelInFunction = (value: Post | null): 'none' | 'some' | undefined =>
  pipe(value, cond([[isNil, () => 'none'], [() => true, () => 'some']]));

// Mistakes in a later branch are found.
// @ts-expect-error Property 'titel' does not exist
export const misspelled = pipe(maybePost, cond([[isNil, () => 'none'], [() => true, (p) => p.titel]]));
// @ts-expect-error The circles are gone.
export const compared = pipe(shape, cond([[isCircle, () => 0], [(s) => s.kind === 'circle', () => 1]]));
// @ts-expect-error A branch is a predicate and a callback.
export const noBranch = cond([[isText, () => 0], undefined]);

// GC-03: in a function with a type parameter, and what its callers get.
export const generic = {
  orDefault: <T,>(x: T | null, d: T): T => guard(complement(isNil), d, x),
  orDefaultCallback: <T extends Post>(x: T | null, d: T) => guard((v) => v !== null, d, x).title,
  key: <T extends Post, K extends keyof T>(x: T | null, d: T, k: K): T[K] => guard(complement(isNil), d, x)[k],
  list: <T,>(xs: (T | null)[], d: T): T[] => xs.map(guard(complement(isNil), d)),
  plain: <T,>(x: T, d: T, ok: (v: T) => boolean): T => guard(ok, d, x),
  own: <T extends string | number>(x: T, d: T): T => guard(isText, d, x),
  cond: <T extends Post>(x: T | null) => pipe(x, cond([[isNil, () => 'none'], [() => true, (v) => v.title]]), (v) => v),
  condKey: <T extends Post, K extends keyof T>(x: T | null, k: K) => cond([[isNil, () => null], [() => true, (v: T | null) => v && v[k]]])(x),
  condValue: <T,>(x: T | null) => cond([[(v: T | null) => v !== null, (v) => [v]], [() => true, () => 'none']])(x),
  // A pipe inside of a branch, and a guard of your own, which leaves T.
  condPipe: <T extends Post>(x: T | null) => pipe(x, cond([[isNil, () => null], [() => true, (v) => pipe(v, (w) => w, (w) => w.title)]]), (v) => v),
  condPipeOther: <T extends Post | null>(x: T) => pipe(x, cond([[isNull, () => 0], [() => true, (v) => pipe(v, (w) => w, (w) => [w])]]), (v) => [v]),
  condPipePresent: <T extends Post>(x: T | null) => pipe(x, cond([[notNil, (v) => pipe(v, (w) => w, (w) => w.title)]]), (v) => v),
  condOwnRest: <T extends Post | null>(x: T) => pipe(x, cond([[isPost, () => 0], [() => true, (v) => ({ ...v })]]), (v) => [v]),
  condOwn: <T extends string | number>(x: T) => pipe(x, cond([[isText, (v) => [v]], [() => true, (v): T => v]]), (v) => v),
};
type Own = Post & { own: 1 };
declare const own: Own;
export const genericCalls = {
  orDefault: generic.orDefault(maybeName, 'anon'),
  key: generic.key(maybePost, post, 'title'),
  list: generic.list(maybePosts, post),
  cond: generic.cond(own),
  condKey: generic.condKey(own, 'own'),
  condValue: generic.condValue(own),
  condPipe: generic.condPipe(own),
  condPipeOther: generic.condPipeOther(maybePost),
  condPipePresent: generic.condPipePresent(own),
  condOwn: generic.condOwn(mixed),
  condOwnRest: generic.condOwnRest(maybePost),
};
export type GenericCalls = Expect<
  Equal<
    typeof genericCalls,
    {
      orDefault: string;
      key: string;
      list: Post[];
      cond: string | undefined;
      condKey: 1 | null | undefined;
      condValue: string | Own[] | undefined;
      condPipe: string | null | undefined;
      condPipeOther: (number | Post[] | undefined)[];
      condPipePresent: string | undefined;
      condOwn: string | number | string[] | undefined;
      condOwnRest: (number | Post | null | undefined)[];
    }
  >
>;

// GC-02, GC-05, GC-DC-12: a list that is saved and called later. If nothing says what the value is, because the first predicate is
// generic, takes `any` or has no parameter, the function is generic. Otherwise that predicate says it.
declare const isReady: <T>(value: T) => boolean;
declare const isOn: () => boolean;
declare const isWord: (value?: string) => boolean;
const orNull = cond([[isNil, () => null], [() => true, (v) => v]]);
const orItem = cond([[isNil, () => 0], [() => true, (v) => [v]]]);
const orText = cond([[isNil, () => 'none'], [isText, () => 1], [(v) => v === false, (v) => [v]], [() => true, () => null]]);
const whenReady = cond([[isReady, (v) => v]]);
const whenOn = cond([[isOn, identity], [() => true, identity]]);
const firstGuards = cond([[isDefined, (v) => [v]], [isReady, () => 0]]);
export const savedLists = {
  same: orNull(maybePost),
  sameInPipe: pipe(maybePost, orNull, (v) => v),
  sameInMap: maybePosts.map(orNull),
  other: orItem(maybePost),
  three: orText(maybeName),
  ready: whenReady(maybePost),
  on: whenOn(maybePost),
  defined: firstGuards(maybeName),
  annotatedLater: cond([[isNil, () => 'none'], [(p: Post) => p.id === '', () => 'empty']]),
  declared: ((): ((value: Post | null) => string | undefined) => cond([[isNil, () => 'none'], [() => true, (p) => p.title]]))(),
  guard: cond([[isText, (v) => v.length], [() => true, (v) => [v]]]),
  union: cond([[(v: string | Post) => typeof v !== 'string', (v) => v.id], [() => true, (v) => v.length]]),
  optional: cond([[isWord, () => 1], [() => true, (v) => [v]]]),
  optionalThenGuard: cond([[isWord, () => 1], [isNil, () => 'none'], [() => true, (v) => v.length]]),
  plainThenGuard: cond([[check, () => 1], [isNil, () => 'none'], [() => true, (v) => v.length]]),
  anyFirst: cond([[Array.isArray, (v) => v.length], [() => true, () => 'x']]),
};
export type SavedLists = Expect<
  Equal<
    typeof savedLists,
    {
      same: Post | null | undefined;
      sameInPipe: Post | null | undefined;
      sameInMap: (Post | null | undefined)[];
      other: number | (Post | null)[] | undefined;
      three: string | number | (string | null)[] | null | undefined;
      ready: Post | null | undefined;
      on: Post | null | undefined;
      defined: number | (string | null | undefined)[] | undefined;
      annotatedLater: (value: Post) => string | undefined;
      declared: (value: Post | null) => string | undefined;
      guard: (value: unknown) => number | unknown[] | undefined;
      union: (value: string | Post) => string | number | undefined;
      optional: (value: string | undefined) => number | (string | undefined)[] | undefined;
      optionalThenGuard: (value: string | undefined) => string | number | undefined;
      plainThenGuard: (value: string | null) => string | number | undefined;
      anyFirst: (value: any) => any;
    }
  >
>;

// Inline and named guards (#37 and #38).
export const inline = pipe(maybePost, cond([[complement(isNil), (p) => p.title], [() => true, () => 'none']]));
// In a saved list with a generic predicate in front, a guard that does not take every value.
// @ts-expect-error the saved list has no input restricting the later guard
export const inlineSaved = cond([[isPresent, () => 1], [complement(isWideText), (v) => v], [() => true, (v) => [v]]]);
// A callback by name that takes only what is left, with a predicate that has no annotation: at the guard and behind it.
export const guardByName = pipe(maybeName, cond([[(v) => v !== null, trimText], [() => true, () => '']]));
export const guardByNameLater = pipe(maybeName, cond([[(v) => v === null, () => ''], [() => true, trimText]]));
export const byName = {
  callback: pipe(maybeName, cond([[(v) => v !== null, (v) => trimText(v)], [() => true, () => '']])),
  annotated: pipe(maybeName, cond([[(v: string | null) => v !== null, trimText], [() => true, () => '']])),
  named: pipe(maybeName, cond([[isText, trimText], [() => true, () => '']])),
  behindNamed: pipe(maybeName, cond([[isNil, () => ''], [() => true, trimText]])),
};
export type ByName = Expect<
  Equal<
    typeof byName,
    {
      callback: string | undefined;
      annotated: string | undefined;
      named: string | undefined;
      behindNamed: string | undefined;
    }
  >
>;
export type InlineTitle = Expect<Equal<typeof inline, string | undefined>>;
export type GuardByName = Expect<Equal<typeof guardByName, string | undefined>>;
export type GuardByNameLater = Expect<Equal<typeof guardByNameLater, string | undefined>>;

export const genericRest = <T extends string | number>(x: T) =>
  pipe(x, cond([[isText, () => ''], [() => true, (v) => v.toFixed()]]));
export const genericDefault = <T,>(x: T | null, d: T) => pipe(x, guard(notNil, d));
// A saved list that starts with isNil: the value is known when it is called, and what the guards leave is not.
const orZero = cond([[isNil, () => 0], [() => true, (v) => v]]);
export const limitSaved = orZero(maybePost);
export type LimitSaved = Expect<Equal<typeof limitSaved, number | Post | null | undefined>>;
// The same list with a callback that puts the value into an object. TypeScript does not fill in the type of the value
// there and leaves the name T, as in 0.19.0. An array is fine, and so is a list whose first predicate says the type.
const boxed = cond([[isNil, () => null], [() => true, (v) => ({ v })]])(maybePost);
// @ts-expect-error Type 'Post' is not assignable to type 'T'
export const limitObject: typeof boxed = { v: post };
// A saved list with a first predicate for `unknown` takes `unknown`. In 0.19.0 it was sometimes generic when the
// callbacks are generic functions, depending on the code in front of it.
export const limitIdentity = cond([[isText, identity], [() => true, identity]])(maybePost);
export type LimitIdentity = Expect<Equal<typeof limitIdentity, unknown>>;
// A predicate for `any` says nothing of the value. A saved cond starts with unknown.
export const limitAny = {
  guard: guard(takesAny, 0)(maybePost),
  guardInPipe: pipe(maybePost, guard(takesAny, null)),
  condInPipe: pipe(maybePost, cond([[takesAny, (v) => v]])),
  condSaved: cond([[takesAny, (v) => v], [() => true, () => 'x']]),
};
export type LimitAny = Expect<
  Equal<
    typeof limitAny,
    {
      guard: number | Post | null;
      guardInPipe: Post | null;
      condInPipe: Post | null | undefined;
      condSaved: (value: unknown) => unknown;
    }
  >
>;
// A callback without an annotation in front of a guard that gets one argument at a time.
// @ts-expect-error 'v' is of type 'unknown'
export const limitCompose = compose((v) => v.length, guard((v: string) => v !== '')('x'));
// The result stays open when the guards name every member.
export const limitOpen = pipe(mixed, cond([[isText, () => 'text'], [(v) => typeof v === 'number', () => 'number']]));
export type LimitOpen = Expect<Equal<typeof limitOpen, string | undefined>>;

const firstChecked = cond([[takesAny, (v) => v]])(maybePost);
// @ts-expect-error An untyped predicate must not hide a misspelled property.
firstChecked.titel;

declare const name: string | null;
export const size = pipe(name, cond([[complement(isNil), v => v.length], [() => true, () => 0]]));
export const trimmed = pipe(name, cond([[v => v !== null, trim], [() => true, () => '']]));
export const skip = pipe(name, unless(v => v === null, trim));
export const inlineTrim = pipe(name, cond([[complement(isNil), trim], [() => true, () => '']]));
export const genericHandlers = <T extends string>(x: T | null) => ({
  when: pipe(x, when(v => v !== null, trim)),
  opposite: pipe(x, when(complement(isNil), trim)),
  either: pipe(x, ifElse(v => v !== null, trim, () => '')),
  later: pipe(x, cond([[v => v === null, () => ''], [() => true, trim]])),
  skip: pipe(x, unless(v => v === null, trim)),
  trimmed: pipe(x, cond([[v => v !== null, trim], [() => true, () => '']])),
  size: pipe(x, cond([[complement(isNil), v => v.length], [() => true, () => 0]])),
});
// @ts-expect-error a plain predicate does not narrow
pipe(name, unless(() => false, trim));
// @ts-expect-error wrong side
pipe(name, unless(v => v !== null, trim));
// @ts-expect-error a plain predicate does not narrow
pipe(name, cond([[() => true, trim], [() => true, () => '']]));
// @ts-expect-error wrong side
pipe(name, cond([[v => v === null, trim], [() => true, () => '']]));
// @ts-expect-error wrong remainder
pipe(name, cond([[v => v !== null, () => ''], [() => true, trim]]));
declare function makePredicate<T>(t: T): (x: T) => boolean;
// @ts-expect-error a predicate returned by a call is not necessarily a guard
pipe(name, cond([[makePredicate(name), v => v.length], [() => true, () => 0]]));
// @ts-expect-error complement of a boolean condition does not remove null
pipe(name, cond([[complement((v: string | null): boolean => v === 'a'), v => v.length], [() => true, () => 0]]));
// @ts-expect-error simple boolean condition does not remove null
pipe(name, cond([[v => v === 'a' || v === null, v => v.length], [() => true, () => 0]]));
// @ts-expect-error a guard for a single literal still leaves other strings
pipe(name, cond([[v => v === 'a', trim], [() => true, (v: null) => v]]));
// @ts-expect-error a literal guard cannot discharge all strings
pipe(name, unless(v => v === 'a', (v: null) => v));
declare const more: string | null | undefined;
// @ts-expect-error undefined remains
pipe(more, unless(v => v === null, trim));
// @ts-expect-error undefined remains
pipe(more, cond([[v => v !== null, trim], [() => true, () => '']]));
declare const impossible: (x: string | null) => x is never;
// @ts-expect-error a guard for never leaves all inputs
pipe(name, unless(impossible, trim));
// @ts-expect-error a guard for never leaves all inputs
pipe(name, cond([[impossible, () => ''], [() => true, trim]]));

export type Size = Expect<Equal<typeof size, number | undefined>>;
export type Trimmed = Expect<Equal<typeof trimmed, string | undefined>>;
export type Skip = Expect<Equal<typeof skip, string | null>>;
export type InlineTrim = Expect<Equal<typeof inlineTrim, string | undefined>>;
export type GenericHandlers = Expect<Equal<ReturnType<typeof genericHandlers<'a'>>, {
  when: string | null;
  opposite: string | null;
  either: string;
  later: string | undefined;
  skip: string | null;
  trimmed: string | undefined;
  size: number | undefined;
}>>;

// A failed object guard still admits primitives represented by {} (#29).
declare const broadInput: {} | null;
const objectGuard = (v: unknown): v is object =>
  (typeof v === 'object' && v !== null) || typeof v === 'function';
const onlyNull = (v: null) => v;
// @ts-expect-error strings can reach this handler
pipe(broadInput, unless(objectGuard, onlyNull));
// @ts-expect-error strings can reach the fallback
pipe(broadInput, cond([[objectGuard, () => null], [() => true, onlyNull]]));

// Without a contextual input, each call supplies its own type.
const savedPresent = cond([[complement(isNil), v => v]]);
const savedPresentPair = cond([[notNil, v => v], [() => true, () => null]]);
export const reusedPresent = {
  text: savedPresent(maybeName),
  post: savedPresent(maybePost),
  pair: savedPresentPair(maybePost),
};
export type ReusedPresent = Expect<Equal<typeof reusedPresent, {
  text: string | null | undefined;
  post: Post | null | undefined;
  pair: Post | null | undefined;
}>>;
export const inlineRemainder = pipe(maybeName, cond([
  [complement(isNil), v => v.length],
  [() => true, v => v satisfies null],
]));
export type InlineRemainder = Expect<Equal<typeof inlineRemainder, number | null | undefined>>;
