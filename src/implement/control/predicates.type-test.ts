// What a predicate does to the type of the value it checks: PRED-01 to PRED-05 in REQUIREMENTS.md.
import {
  complement,
  cond,
  dropWhile,
  equals,
  evolve,
  filter,
  find,
  guard,
  hasPath,
  ifElse,
  isEmpty,
  isNil,
  isType,
  map,
  partition,
  pipe,
  pipeAsync,
  pipeAsyncSideEffect,
  pipeSideEffect,
  pipeWithDeps,
  takeWhile,
  tap,
  unless,
  when,
  SideEffect,
} from '../../index';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

type Post = { id: string; title: string };
declare const maybePost: Post | null;
declare const posts: Post[];
declare const maybePosts: (Post | null)[];
declare const maybeName: string | null;
const notFound = () => SideEffect.of(() => 404);

// PRED-01: no predicate turns the value into `any`.
export const whenPredicates = {
  isNil: pipeSideEffect(maybePost, when(isNil, notFound), (v) => v),
  isEmpty: pipeSideEffect(posts, when(isEmpty, notFound), (v) => v),
  isType: pipeSideEffect(posts, when(isType('null'), notFound), (v) => v),
  hasPath: pipeSideEffect(posts, when(hasPath(['0', 'id']), notFound), (v) => v),
  equals: pipeSideEffect(maybePost, when(equals(null), notFound), (v) => v),
  complement: pipeSideEffect(maybePost, when(complement(isNil), notFound), (v) => v),
};
export type WhenPredicates = Expect<
  Equal<
    typeof whenPredicates,
    {
      isNil: Post | SideEffect<number>;
      isEmpty: Post[] | SideEffect<number>;
      isType: Post[] | SideEffect<number>;
      hasPath: Post[] | SideEffect<number>;
      equals: Post | null | SideEffect<number>;
      complement: SideEffect<number> | null;
    }
  >
>;

export const helpers = {
  unless: pipe(posts, unless(isEmpty, (v) => v.length), (v) => v),
  ifElse: pipe(posts, ifElse(isEmpty, () => 0, (v) => v), (v) => v),
  ifElseGuard: pipe(maybePost, ifElse(isNil, () => 0, (v) => v.title), (v) => v),
  cond: pipe(maybePost, cond([[isNil, () => 0], [() => true, (v) => v]]), (v) => v),
  filter: pipe([posts], filter(isEmpty), (v) => v),
  filterGuard: pipe(maybePosts, filter(isNil), (v) => v),
  filterNot: pipe(maybePosts, filter((v) => !isNil(v)), (v) => v),
  find: pipe([posts], find(isEmpty), (v) => v),
  partition: pipe(maybePosts, partition(isNil), (v) => v),
  takeWhile: pipe([posts], takeWhile(isEmpty), (v) => v),
  dropWhile: pipe(maybePosts, dropWhile(isNil), (v) => v),
};
export type Helpers = Expect<
  Equal<
    typeof helpers,
    {
      unless: number | Post[];
      ifElse: number | Post[];
      ifElseGuard: string | number;
      cond: number | Post | undefined;
      filter: Post[][];
      filterGuard: null[];
      filterNot: Post[];
      find: Post[] | undefined;
      partition: [null[], Post[]];
      takeWhile: Post[][];
      dropWhile: (Post | null)[];
    }
  >
>;

// PRED-04: outside a pipe.
export const fromAny = (value: any) => (isNil(value) ? 0 : value.anything);
export const fromAnyItems = (values: any[]) => values.filter((value) => !isNil(value));
export const fromUnknown = (value: unknown) => (isNil(value) ? value : 0);
export const fromString = (value: string) => (isNil(value) ? 0 : value.length);
export const fromOptional = (value: { name?: string }) => (isNil(value.name) ? 0 : value.name.length);
export const fromGeneric = <T extends { id: string }>(value: T | null) => (isNil(value) ? 0 : value.id);
export const nativeFilter = maybePosts.filter(isNil);
export const asCallback: (value: Post | null) => boolean = isNil;
export type OutsidePipes = [
  Expect<Equal<ReturnType<typeof fromAny>, any>>,
  Expect<Equal<ReturnType<typeof fromAnyItems>, any[]>>,
  Expect<Equal<ReturnType<typeof fromUnknown>, 0 | null | undefined>>,
  Expect<Equal<ReturnType<typeof fromString>, number>>,
  Expect<Equal<ReturnType<typeof fromOptional>, number>>,
  Expect<Equal<ReturnType<typeof fromGeneric>, string | 0>>,
  Expect<Equal<typeof nativeFilter, null[]>>,
];

// PRED-02: isNil narrows for the steps that follow.
const load = async (id: string): Promise<Post | null> => (id === '' ? null : { id, title: id });
export const earlyExit = {
  sync: pipeSideEffect(maybePost, when(isNil, notFound), (v) => v.title),
  async: pipeAsyncSideEffect('1', load, when(isNil, notFound), (v) => v.title),
  ownGuard: pipeSideEffect(maybePost, when((v): v is null => v === null, notFound), (v) => v.title),
  withCallbackValue: pipeSideEffect(maybeName, when(isNil, (v) => SideEffect.of(() => v)), (v) => v),
};
export type EarlyExit = Expect<
  Equal<
    typeof earlyExit,
    {
      sync: string | SideEffect<number>;
      async: Promise<string | SideEffect<number>>;
      ownGuard: string | SideEffect<number>;
      withCallbackValue: string | SideEffect<null>;
    }
  >
>;
// The example of the bug report.
// @ts-expect-error Property 'titel' does not exist on type 'Post'
export const misspelled = pipeSideEffect(maybePost, when(isNil, notFound), (v) => v.titel);

// PRED-03: when and unless use what the guard says about the value they leave as it is.
type Size = 's' | 'm';
declare const maybeSize: Size | null;
export const kept = {
  defaultText: pipe(maybeName, when(isNil, () => 'anon'), (v) => v),
  defaultObject: pipe(maybePost, when(isNil, () => ({ id: '0', title: '' })), (v) => v),
  defaultLiteral: pipe(maybeSize, when(isNil, () => 's'), (v) => v),
  defaultValueLast: when(isNil, () => 'anon', maybeName),
  otherType: pipe(maybeName, when(isNil, () => 0), (v) => v),
  stillNil: pipe(maybeName, when(isNil, () => undefined), (v) => v),
  unless: pipe(maybePost, unless(isNil, (v) => v.title), (v) => v),
  unlessValueLast: unless(isNil, (v) => v.title, maybePost),
  whenValueLast: when(isNil, (v) => [v], maybeName),
  unlessWraps: pipe(maybePost, unless(isNil, (v) => ({ post: v })), (v) => v),
  whenWraps: pipe(maybePost, when((v): v is Post => v !== null, (v) => ({ post: v })), (v) => v),
  whenReturnsItsValue: pipe(maybePost, when((v): v is Post => v !== null, (v) => [v]), (v) => v),
  unlessInline: pipe([1, 2] as number[] | null, unless(isNil, map((n) => `${n}`)), (v) => v),
};
export type Kept = Expect<
  Equal<
    typeof kept,
    {
      defaultText: string;
      defaultObject: Post;
      defaultLiteral: Size;
      defaultValueLast: string;
      otherType: string | number;
      stillNil: string | undefined;
      unless: string | null;
      unlessValueLast: string | null;
      whenValueLast: string | null[];
      unlessWraps: { post: Post } | null;
      whenWraps: { post: Post } | null;
      whenReturnsItsValue: Post[] | null;
      unlessInline: string[] | null;
    }
  >
>;

// PRED-DC-5 and PRED-DC-6: an annotated callback does not decide what the step accepts.
export const annotated = {
  unless: pipe(maybePost, unless(isNil, (v: Post) => v.title), (v) => v),
  ifElse: pipe(maybePost, ifElse(isNil, () => 0, (v: Post) => v.title), (v) => v),
  ifElseBoth: pipe(maybePost, ifElse(isNil, (v: null) => v, (v: Post) => v.title), (v) => v),
  ifElseFirst: pipe(maybePost, ifElse(isNil, (v: null) => v, (v) => v.title), (v) => v),
  when: pipe(maybeName, when(isNil, (v: null) => [v]), (v) => v),
  plain: pipe(posts, when(isEmpty, (v: Post[]) => v.length), (v) => v),
  whenValueLast: when(isNil, (v: null) => [v], maybeName),
  unlessValueLast: unless(isNil, (v: Post) => v.title, maybePost),
  ifElseValueLast: ifElse(isNil, (v: null) => v, (v: Post) => v.title, maybePost),
};
export type Annotated = Expect<
  Equal<
    typeof annotated,
    {
      unless: string | null;
      ifElse: string | number;
      ifElseBoth: string | null;
      ifElseFirst: string | null;
      when: string | null[];
      plain: number | Post[];
      whenValueLast: string | null[];
      unlessValueLast: string | null;
      ifElseValueLast: string | null;
    }
  >
>;
// @ts-expect-error the callback does not accept the value
export const wrongCallback = pipe(maybePost, unless(isNil, (v: Date) => v.getTime()));

// PRED-05: without a type guard nothing changes.
declare const settings: { a: number; b?: string };
export const unguarded = {
  sameType: pipe(3, when((n) => n > 0, () => 0), (v) => v),
  smallerObject: pipe(settings, when((v) => v.a > 0, (v) => ({ a: v.a })), (v) => v),
  inlineTap: pipe(settings, when((v) => v.a > 0, tap((v) => void v.a)), (v) => v),
  inlineTapGuard: pipe(maybePost, when((v): v is Post => v !== null, tap((v) => void v.title)), (v) => v),
  inlineMap: pipe([1, 2], when((v) => v.length > 0, map((n) => n + 1)), (v) => v),
};
export type Unguarded = Expect<
  Equal<
    typeof unguarded,
    {
      sameType: number;
      smallerObject: { a: number; b?: string };
      inlineTap: { a: number; b?: string };
      inlineTapGuard: Post | null;
      inlineMap: number[];
    }
  >
>;

declare const newPost: (init?: Partial<Post>) => Post;
// Saved without a pipe around it: the callback or the type arguments decide T.
export const saved = {
  same: when(isEmpty, (text: string) => `${text}!`),
  other: when(isEmpty, (text: string) => text.length),
  unless: unless(isNil, (text: string) => text.length),
  nil: when(isNil, (_: Post | null | undefined) => newPost()),
  nilOptional: when(isNil, newPost),
  nilOnly: when(isNil, (_: null | undefined) => 0),
  nilOther: unless((v) => v !== null, (v: Post | null | undefined) => (v ? 1 : 0)),
  nilIfElse: ifElse(isNil, (_: Post | null) => null, (v) => v.id),
  ownGuard: when(isPresent, (v: object | null) => v),
  firstStep: pipe(when(isNil, (_: Post | null | undefined) => newPost()), (v) => v)(maybePost),
  oneArgument: when<string | null>(isNil, () => 'x'),
  twoArguments: when<string, number>((text) => text === '', (text) => text.length),
  steps: ifElse((post: Post | null) => post === null)(() => 0)((post) => post),
};
export type Saved = Expect<
  Equal<
    typeof saved,
    {
      same: (value: string) => string;
      other: (value: string) => string | number;
      unless: (value: string) => number;
      nil: (value: Post | null | undefined) => Post;
      nilOptional: (value: Partial<Post> | undefined) => Post | Partial<Post>;
      nilOnly: (value: null | undefined) => number;
      nilOther: (value: Post | null | undefined) => 0 | 1 | Post | undefined;
      nilIfElse: (value: Post | null) => string | null;
      ownGuard: (value: object | null) => object | null;
      firstStep: Post;
      oneArgument: (value: string | null) => string | null;
      twoArguments: (value: string) => string | number;
      steps: (value: Post | null) => number | Post;
    }
  >
>;

// Explicit type arguments of 0.17.4, also with a predicate that is a call and with a function as value.
export const explicit = {
  when: when<Post | null, number>(complement(isNil), () => 1),
  unless: unless<string | null, string>(complement(isNil), () => ''),
  value: when<Post | null, number>(complement(isNil), () => 1, maybePost),
  ifElse: ifElse<Post | null, number, string>(complement(isNil), () => 1, () => 'a'),
  function: when<(() => number) | null, number>(isType('string'), () => 1),
  object: unless<object, number>(isType('string'), () => 1),
  unknown: when<unknown, number>(isNil, () => 1),
  unknownIfElse: ifElse<unknown, number, any>(isNil, () => 1, () => 'a'),
};
export type Explicit = Expect<
  Equal<
    typeof explicit,
    {
      when: (value: Post | null) => number | Post | null;
      unless: (value: string | null) => string | null;
      value: number | Post | null;
      ifElse: (value: Post | null) => string | number;
      function: (value: (() => number) | null) => number | (() => number) | null;
      object: (value: object) => number | object;
      unknown: (value: unknown) => unknown;
      unknownIfElse: (value: unknown) => any;
    }
  >
>;

// A callback without a type does not turn the value into `any` or `unknown`.
declare const untyped: any;
export const untypedCallbacks = [
  pipe(maybePost, when(isNil, untyped), (v) => v),
  pipe(maybePost, unless(isNil, untyped), (v) => v),
  pipe(maybePost, when((v) => v === null, untyped), (v) => v),
  when(isNil, untyped)(maybePost),
] satisfies (Post | null)[];
export type UntypedCallbacks = Expect<Equal<0 extends 1 & (typeof untypedCallbacks)[number] ? 'any' : 'typed', 'typed'>>;

// A saved pipeline takes the type from its first step.
export const savedPipelines = {
  fromValue: (post: Post | null) => pipeSideEffect(post, when(isNil, notFound), (v) => v.title),
  annotated: pipeSideEffect(when((post: Post | null) => post === null, notFound), (v) => v.title)(maybePost),
  later: pipeSideEffect(load0, when(isNil, notFound), (v) => v.title)('1'),
  asStep: pipeSideEffect(maybePost, when(isNil, notFound), when(isEmpty, notFound), (v) => v.title),
};
function load0(id: string): Post | null {
  return id === '' ? null : { id, title: id };
}
export type SavedPipelines = Expect<
  Equal<
    typeof savedPipelines,
    {
      fromValue: (post: Post | null) => string | SideEffect<number>;
      annotated: string | SideEffect<number>;
      later: string | SideEffect<number>;
      asStep: string | SideEffect<number>;
    }
  >
>;
// @ts-expect-error the second step receives unknown
export const firstStep = pipeSideEffect(when(isNil, notFound), (v: Post) => v.title);
const orNotFound = when(isNil, notFound);
export const reused = pipeSideEffect(maybePost, orNotFound, (v) => v.title);
export type Reused = Expect<Equal<typeof reused, string | SideEffect<number>>>;

// Unusual inputs.
declare const anything: any;
declare const something: unknown;
declare const nothing: null;
declare const optionalName: string | null | undefined;
export const inputs = {
  any: pipe(anything, when(isNil, () => 0), (v) => v),
  unknown: pipe(something, when(isNil, () => 0), (v) => v),
  onlyNull: pipe(nothing, when(isNil, () => 'x'), (v) => v),
  neverNil: pipe('s', when(isNil, () => 'x'), (v) => v),
  neverNilUnless: pipe('s', unless(isNil, (v) => v.length), (v) => v),
  onlyNullGuard: pipe(optionalName, when((v): v is null => v === null, () => 'x'), (v) => v),
  onlyNullUnless: pipe(optionalName, unless((v): v is null => v === null, (v) => v ?? ''), (v) => v),
  onlyNullUnlessOther: pipe(optionalName, unless((v): v is null => v === null, (v) => [v]), (v) => v),
  onlyNullIfElse: pipe(optionalName, ifElse((v): v is null => v === null, (v) => ({ yes: v }), (v) => ({ no: v })), (v) => v),
  bothNil: pipe(optionalName, when(isNil, () => 'x'), (v) => v),
  throws: pipe(maybePost, when(isNil, () => { throw new Error('missing'); }), (v) => v),
};
export type Inputs = Expect<
  Equal<
    typeof inputs,
    {
      any: any;
      unknown: {};
      onlyNull: string;
      neverNil: string;
      neverNilUnless: number;
      onlyNullGuard: string | undefined;
      onlyNullUnless: string | null;
      onlyNullUnlessOther: (string | undefined)[] | null;
      onlyNullIfElse: { yes: null } | { no: string | undefined };
      bothNil: string;
      throws: Post;
    }
  >
>;

// PRED-07: inside a function with a type parameter, and for the callers of that function.
type Item = { id: number; name?: string };
declare const maybeItem: Item | null;
declare const maybeItems: Item[] | null;
declare const findItem: (item: Item) => Item | null;
declare const loadItem: (item: Item) => Promise<Item | null>;
type HasId = { id: number };
const generic = {
  exit: <T extends HasId>(x: T | null) => pipeSideEffect(x, when(isNil, notFound), (v) => [v]),
  exitProperty: <T extends HasId>(x: T | null) => pipeSideEffect(x, when(isNil, notFound), (v) => v.id),
  exitAfterStep: <T extends HasId>(x: T, step: (x: T) => Promise<T | null>) => pipeAsyncSideEffect(x, step, when(isNil, notFound), (v) => v),
  exitSaved: <T extends HasId>(step: (x: T) => T | null) => pipeSideEffect(step, when(isNil, notFound), (v) => v),
  whenDefault: <T extends HasId>(x: T | null | undefined) => pipe(x, when(isNil, () => 0), (v) => v),
  whenValue: <T extends HasId>(x: T | null) => pipe(x, when(isNil, (v) => [v]), (v) => v),
  whenValueLast: <T extends HasId>(x: T | null) => when(isNil, () => 0, x),
  unlessSame: <T extends HasId>(x: T | null) => pipe(x, unless(isNil, (v) => v), (v) => v),
  unlessValue: <T extends HasId>(x: T | null) => pipe(x, unless(isNil, (v) => v.id), (v) => v),
  unlessMap: <T,>(x: T[] | null) => pipe(x, unless(isNil, map((v) => [v])), (v) => v),
  unlessValueLast: <T extends HasId>(x: T | null) => unless(isNil, (v) => v.id, x),
  ifElse: <T extends HasId>(x: T | null) => pipe(x, ifElse(isNil, () => null, (v) => v.id), (v) => v),
  isEmpty: <T extends HasId>(x: T[]) => pipeSideEffect(x, when(isEmpty, notFound), (v) => v),
};
export const genericResults = {
  exit: generic.exit(maybeItem),
  exitProperty: generic.exitProperty(maybeItem),
  exitAfterStep: generic.exitAfterStep({ id: 1 } as Item, loadItem),
  exitSaved: generic.exitSaved(findItem)({ id: 1 }),
  whenDefault: generic.whenDefault(maybeItem),
  whenValue: generic.whenValue(maybeItem),
  whenValueLast: generic.whenValueLast(maybeItem),
  unlessSame: generic.unlessSame(maybeItem),
  unlessValue: generic.unlessValue(maybeItem),
  unlessMap: generic.unlessMap(maybeItems),
  unlessValueLast: generic.unlessValueLast(maybeItem),
  ifElse: generic.ifElse(maybeItem),
  isEmpty: generic.isEmpty([{ id: 1 }] as Item[]),
};
export type GenericResults = Expect<
  Equal<
    typeof genericResults,
    {
      exit: Item[] | SideEffect<number>;
      exitProperty: number | SideEffect<number>;
      exitAfterStep: Promise<Item | SideEffect<number>>;
      exitSaved: Item | SideEffect<number>;
      whenDefault: number | Item;
      whenValue: Item | null[];
      whenValueLast: number | Item;
      unlessSame: Item | null;
      unlessValue: number | null;
      unlessMap: Item[][] | null;
      unlessValueLast: number | null;
      ifElse: number | null;
      isEmpty: Item[] | SideEffect<number>;
    }
  >
>;

// More than one step with isNil, and a pipe that goes on with a value or an early exit.
declare const odd: boolean;
const several = {
  defaults: <T extends HasId>(x: T | null, d: T) => pipe(x, when(isNil, () => d), when(isNil, () => d), (v) => v.id),
  defaultsOther: <T extends HasId>(x: T | null | undefined) => pipe(x, when(isNil, () => 0), when(isNil, () => 'a'), (v) => v),
  unless: <T extends HasId>(x: T | null) => pipe(x, unless(isNil, (v) => v), unless(isNil, (v) => v.id), (v) => v),
  ifElse: <T extends HasId>(x: T | null, d: T) => pipe(x, ifElse(isNil, () => d, (v) => v), when(isNil, () => d), (v) => v.id),
  exits: <T extends HasId>(x: T | null) => pipeSideEffect(x, when(isNil, notFound), when(isNil, notFound), when(isNil, notFound), (v) => v.id),
  exitThenEmpty: <T extends HasId>(x: T) => pipeSideEffect(x, (v) => (odd ? notFound() : v), when(isEmpty, notFound), (v) => v),
  exitThenUnless: <T extends HasId>(x: T) => pipeSideEffect(x, (v) => (odd ? notFound() : v), unless(isNil, (v) => v.id), (v) => v),
  exitThenTap: <T extends HasId>(x: T) => pipeSideEffect(x, (v) => (odd ? notFound() : v), tap((v) => v.id), (v) => v.id),
  asyncExits: <T extends HasId>(x: T | null) => pipeAsyncSideEffect(x, when(isNil, async () => notFound()), when(isNil, notFound), (v) => v.id),
  asyncExitThenEmpty: <T extends HasId>(x: T) => pipeAsyncSideEffect(x, async (v) => (odd ? notFound() : v), when(isEmpty, notFound), (v) => v.id),
  asyncDefaults: <T extends HasId>(x: T | null) => pipeAsync(x, when(isNil, async () => 0), when(isNil, async () => 0), (v) => v),
  asyncThenEmpty: <T extends HasId>(x: T) => pipeAsync(x, async (v) => v, when(isEmpty, () => 0), (v) => v),
  deps: <T extends HasId>(x: T | null) => pipeWithDeps(pipe)(x, when(isNil, () => 0), when(isNil, () => 0), (v) => v)({}),
  depsAsync: <T extends HasId>(x: T) => pipeWithDeps(pipeAsync)(x, async (v) => v, when(isEmpty, () => 0), (v) => v),
  depsExit: <T extends HasId>(x: T) => pipeWithDeps(pipeSideEffect)(x, (v) => (odd ? notFound() : v), when(isEmpty, notFound), (v) => v.id),
};
export const severalResults = {
  defaults: several.defaults(maybeItem, { id: 1 }),
  defaultsOther: several.defaultsOther(maybeItem),
  unless: several.unless(maybeItem),
  ifElse: several.ifElse(maybeItem, { id: 1 }),
  exits: several.exits(maybeItem),
  exitThenEmpty: several.exitThenEmpty({ id: 1 } as Item),
  exitThenUnless: several.exitThenUnless({ id: 1 } as Item),
  exitThenTap: several.exitThenTap({ id: 1 } as Item),
  asyncExits: several.asyncExits(maybeItem),
  asyncExitThenEmpty: several.asyncExitThenEmpty({ id: 1 } as Item),
  asyncDefaults: several.asyncDefaults(maybeItem),
  asyncThenEmpty: several.asyncThenEmpty({ id: 1 } as Item),
  deps: several.deps(maybeItem),
  depsAsync: several.depsAsync({ id: 1 } as Item)({}),
  depsExit: several.depsExit({ id: 1 } as Item)({}),
};
export type SeveralResults = Expect<
  Equal<
    typeof severalResults,
    {
      defaults: number;
      defaultsOther: string | number | Item;
      unless: number | null;
      ifElse: number;
      exits: number | SideEffect<number>;
      exitThenEmpty: Item | SideEffect<number>;
      exitThenUnless: number | SideEffect<number>;
      exitThenTap: number | SideEffect<number>;
      asyncExits: Promise<number | SideEffect<number>>;
      asyncExitThenEmpty: Promise<number | SideEffect<number>>;
      asyncDefaults: Promise<number | Item>;
      asyncThenEmpty: Promise<number | Item>;
      deps: number | Item;
      depsAsync: Promise<number | Item>;
      depsExit: number | SideEffect<number>;
    }
  >
>;

// PRED-02: a callback of a helper may return a Promise of another type than the value.
export const asyncCallbacks = {
  default: pipeAsync(maybePost, when(isNil, async () => 0), (v) => v),
  exit: pipeAsyncSideEffect(maybePost, when(isNil, async () => notFound()), (v) => v.id),
  either: pipeAsync(maybePost, ifElse(isNil, () => 0, async (v) => v.id), (v) => v),
  notAGuard: pipeAsync(posts, when(isEmpty, async () => 'none'), (v) => v),
};
export type AsyncCallbacks = Expect<
  Equal<
    typeof asyncCallbacks,
    {
      default: Promise<number | Post>;
      exit: Promise<string | SideEffect<number>>;
      either: Promise<string | number>;
      notAGuard: Promise<string | Post[]>;
    }
  >
>;

// PRED-05: a type argument of an async pipe names the value, also when the step returns a Promise of it.
declare const itemById: (id: number) => Promise<Item>;
export const asyncTypeArguments = {
  one: pipeAsync<number, string>(1, async (v) => `${v}`),
  two: pipeAsync<number, Item, number>(1, itemById, (v) => v.id),
  both: pipeAsync<number, number, string>(1, async (v) => v + 1, async (v) => `${v}`),
  value: pipeAsync<number, number, string>(1, (v) => v + 1, (v) => `${v}`),
  promise: pipeAsync<number, Promise<Item>, number>(1, itemById, (v) => v.id),
  effect: pipeAsyncSideEffect<number, Item, number>(1, itemById, (v) => v.id),
  wider: pipeAsync<number, Item | null, number>(1, itemById, (v) => v?.id ?? 0),
  generic: (<R>(step: (v: number) => Promise<R>) => pipeAsync<number, R, R>(1, step, (v) => v))(itemById),
};
export type AsyncTypeArguments = Expect<
  Equal<
    typeof asyncTypeArguments,
    {
      one: Promise<string>;
      two: Promise<number>;
      both: Promise<string>;
      value: Promise<string>;
      promise: Promise<number>;
      effect: Promise<number>;
      wider: Promise<number>;
      generic: Promise<Item>;
    }
  >
>;
// @ts-expect-error the step returns a Promise of an Item, and not of a string
pipeAsync<number, string>(1, itemById);
// Known limit: a synchronous pipe in an async function, with a step of a generic type that may return a Promise.
export const maybeAsync = async <R>(step: (v: number) => R | Promise<R>): Promise<R> => pipeAsync(1, step, (v) => v);
export const maybeSync = async <R>(step: (v: number) => R | Promise<R>): Promise<R> =>
  // @ts-expect-error use pipeAsync, as above
  pipe(1, step, (v) => v);

// PRED-05: a guard of your own for one of null and undefined leaves the other one in the value.
declare const isNullOf: <V>(value: V) => value is V & null;
declare const isUndefinedOf: <V>(value: V) => value is Extract<V, undefined>;
declare const isNullOfAny: (value: unknown) => value is null;
const oneOfBoth = {
  null: <T extends HasId>(x: T | null | undefined) => pipe(x, when(isNullOf, () => 'n'), (v) => v),
  undefined: <T extends HasId>(x: T | null | undefined) => pipe(x, when(isUndefinedOf, () => 'u'), (v) => v),
  unknown: <T extends HasId>(x: T | null | undefined) => when(isNullOfAny, () => 'n', x),
  ifElse: <T extends HasId>(x: T | null | undefined) => pipe(x, ifElse(isNullOf, () => 'n', (v) => v), (v) => v),
  both: <T extends HasId>(x: T | null | undefined) => pipe(x, when(isNil, () => 'b'), (v) => v),
  undefinedOfNull: <T extends HasId>(x: T | null) => pipe(x, when(isUndefinedOf, () => 'u'), (v) => v),
  nullOfUndefined: <T extends HasId>(x: T | undefined) => pipe(x, when(isNullOf, () => 'n'), (v) => v),
  unlessUnknown: <T extends HasId>(x: T | null | undefined) => unless(isNullOfAny, (v) => [v], x),
  unlessUndefinedOfNull: <T extends HasId>(x: T | null) => pipe(x, unless(isUndefinedOf, () => 'o'), (v) => v),
  unlessValueOfNull: <T extends HasId>(x: T | null) => unless(isUndefinedOf, (v) => ({ v }), x),
  unlessValueOfUndefined: <T extends HasId>(x: T | undefined) => unless(isNullOf, (v) => ({ v }), x),
  unlessNullable: <T extends HasId | null>(x: T) => unless(isUndefinedOf, (v) => ({ v }), x),
  unlessOptional: <T extends HasId | undefined>(x: T) => unless(isNullOf, (v) => ({ v }), x),
  ifElseNullable: <T extends HasId | null>(x: T) => ifElse(isUndefinedOf, () => 'u', (v) => ({ v }), x),
  ifElseUnknown: <T extends HasId>(x: T | null | undefined) => ifElse(isNullOfAny, () => 'n', (v) => [v], x),
  ifElseOfNull: <T extends HasId>(x: T | null) => pipe(x, ifElse(isUndefinedOf, () => 'u', (v) => v), (v) => v),
  ifElseOfUndefined: <T extends HasId>(x: T | undefined) => pipe(x, ifElse(isNullOf, () => 'n', (v) => v), (v) => v),
};
declare const anyItem: Item | null | undefined;
declare const optionalItem: Item | undefined;
export const oneOfBothResults = {
  null: oneOfBoth.null(anyItem),
  undefined: oneOfBoth.undefined(anyItem),
  unknown: oneOfBoth.unknown(anyItem),
  ifElse: oneOfBoth.ifElse(anyItem),
  both: oneOfBoth.both(anyItem),
  undefinedOfNull: oneOfBoth.undefinedOfNull(maybeItem),
  nullOfUndefined: oneOfBoth.nullOfUndefined(optionalItem),
  unlessUnknown: oneOfBoth.unlessUnknown(anyItem),
  unlessUndefinedOfNull: oneOfBoth.unlessUndefinedOfNull(maybeItem),
  unlessValueOfNull: oneOfBoth.unlessValueOfNull(maybeItem),
  unlessValueOfUndefined: oneOfBoth.unlessValueOfUndefined(optionalItem),
  unlessNullable: oneOfBoth.unlessNullable(maybeItem),
  unlessOptional: oneOfBoth.unlessOptional(optionalItem),
  ifElseNullable: oneOfBoth.ifElseNullable(maybeItem),
  ifElseUnknown: oneOfBoth.ifElseUnknown(anyItem),
  ifElseOfNull: oneOfBoth.ifElseOfNull(maybeItem),
  ifElseOfUndefined: oneOfBoth.ifElseOfUndefined(optionalItem),
};
export type OneOfBothResults = Expect<
  Equal<
    typeof oneOfBothResults,
    {
      null: string | Item | undefined;
      undefined: string | Item | null;
      unknown: string | Item | undefined;
      ifElse: string | Item | undefined;
      both: string | Item;
      undefinedOfNull: string | Item | null;
      nullOfUndefined: string | Item | undefined;
      unlessUnknown: (Item | undefined)[] | null;
      unlessUndefinedOfNull: string;
      unlessValueOfNull: { v: Item | null };
      unlessValueOfUndefined: { v: Item | undefined };
      unlessNullable: { v: Item | null };
      unlessOptional: { v: Item | undefined };
      ifElseNullable: string | { v: Item | null };
      ifElseUnknown: string | (Item | undefined)[];
      ifElseOfNull: string | Item | null;
      ifElseOfUndefined: string | Item | undefined;
    }
  >
>;

// PRED-05: when the callback returns `any`, for example JSON.parse, so does the helper, as TypeScript does for
// `isNil(v) ? v : JSON.parse(v)`. The type of the value would be wrong, and `v.user` would not compile.
type IsAny<T> = 0 extends 1 & T ? true : false;
type AllAny<R> = { [K in keyof R]: IsAny<Awaited<R[K]>> } extends { [K in keyof R]: true } ? true : false;
export const parsed = {
  unless: pipe(maybeName, unless(isNil, (v) => JSON.parse(v)), (v) => v?.user),
  unlessReference: pipe(maybeName, unless(isNil, JSON.parse), (v) => v),
  unlessValueLast: unless(isNil, (v) => JSON.parse(v), maybeName),
  unlessSaved: unless(isNil, () => JSON.parse('{}'))(maybeName),
  unlessNotAGuard: pipe('{}', unless(isEmpty, (v) => JSON.parse(v)), (v) => v.user),
  when: pipe(maybeName, when(isNil, () => JSON.parse('{}')), (v) => v.user),
  whenValueLast: when(isNil, () => JSON.parse('{}'), maybePost),
  whenSaved: when(isNil, () => JSON.parse('{}'))(maybePost),
  whenNotAGuard: pipe('{}', when((v) => v.length > 1, (v) => JSON.parse(v)), (v) => v.user),
  whenNotAGuardValueLast: when((v: string) => v.length > 1, (v) => JSON.parse(v), '{}'),
  ifElse: pipe(maybeName, ifElse(isNil, () => null, (v) => JSON.parse(v)), (v) => v.user),
  effect: pipeSideEffect(maybeName, unless(isNil, (v) => JSON.parse(v)), (v) => v),
  async: pipeAsync(maybeName, unless(isNil, async (v) => JSON.parse(v)), (v) => v?.user),
  generic: (<T extends HasId>(x: T | null) => pipe(x, when(isNil, () => JSON.parse('{}')), (v) => v.user))(maybeItem),
  genericUnless: (<T extends HasId>(x: T | null) => unless(isNil, (v) => JSON.parse(`${v.id}`), x))(maybeItem),
};
export type Parsed = Expect<Equal<AllAny<typeof parsed>, true>>;

// The result is still a T for the function itself, so that it can say so: the types of 0.17.4 (PRED-05).
export const returned = {
  unlessNil: <T,>(x: T | undefined, f: (v: T) => T): T | undefined => unless(isNil, (v) => f(v as T), x),
  unlessNilSaved: <T,>(x: T | null, f: (v: T | null) => T | null): T | null => unless(isNil, f)(x),
  unlessNilCurried: <T,>(f: (v: T) => T): ((v: T) => T) => unless(isNil, f),
  unlessNilValue: <T,>(x: T): T | null => unless(isNil, () => null)(x),
  unlessOwn: <T,>(x: T, f: (v: T) => T): T => unless((v: T): v is Exclude<T, null> => v !== null, f, x),
  whenNil: <T,>(x: T | null, d: T): T | null => when(isNil, () => d, x),
  whenOwn: <T,>(x: T, f: (v: T) => T): T => when(isPresent, f)(x),
  compact: <T,>(xs: T[]): T[] => pipe(xs, filter(complement(isNil))),
  compactSaved: <T,>(xs: T[]): T[] => filter(complement(isNil))(xs),
  onlyNil: <T,>(xs: T[]): T[] => filter(isNil)(xs),
  find: <T,>(xs: T[]): T | undefined => find(complement(isNil))(xs),
  takeWhile: <T,>(xs: T[]): T[] => pipe(xs, takeWhile(complement(isNil))),
  dropWhile: <T,>(xs: T[]): T[] => dropWhile(isNil)(xs),
  guard: <T,>(d: T): ((v: T) => T) => guard(complement(isNil), d),
  guardOneByOne: <T,>(d: T): ((v: T) => T) => guard(complement(isNil))(d),
  narrowed: <T extends HasId>(x: T | null): T | number => {
    if (isNil(x)) return 0;
    const item: T = x;
    return item;
  },
};

// PRED-07: such a callback can do with the value what it can do with a T, for example read it by a key of T
// or call it.
export const usedAsT = {
  key: <T extends HasId, K extends keyof T>(x: T | null, k: K) => pipe(x, unless(isNil, (v) => v[k]), (v) => v),
  keyIfElse: <T extends HasId, K extends keyof T>(x: T | null, k: K) => pipe(x, ifElse(isNil, () => null, (v) => v[k]), (v) => v),
  keyAfterStep: <T extends HasId, K extends keyof T>(x: T | null, k: K) => pipe(x, when(isNil, () => null), unless(isNil, (v) => v[k]), (v) => v),
  keyAfterDefault: <T extends HasId, K extends keyof T>(x: T | null, k: K, d: T) => pipe(x, when(isNil, () => d), when(isEmpty, () => d), (v) => v[k]),
  keyAsync: <T extends HasId, K extends keyof T>(x: T | null, k: K) => pipeAsync(x, unless(isNil, (v) => v[k]), (v) => v),
  keys: <T extends object>(x: T | null) => pipe(x, unless(isNil, (v) => (Object.keys(v) as (keyof T)[]).map((k) => v[k])), (v) => v),
  annotated: <T extends HasId>(x: T | null) => pipe(x, unless(isNil, (v: NonNullable<T>) => v.id), (v) => v),
  asT: <T extends HasId>(x: T | null, f: (v: T) => string) => pipe(x, unless(isNil, (v) => f(v)), (v) => v),
  call: <T extends (n: number) => string>(x: T | null) => pipe(x, unless(isNil, (v) => v(1)), (v) => v),
  asIndex: <T extends number>(x: T | null, names: string[]) => pipeAsync(x, unless(isNil, (v) => names[v]), (v) => v),
  asIndexOfPromises: <T extends number>(x: T, names: Promise<string>[]) => pipeAsync({ x }, ({ x }) => (x ? names[x]! : 1), (v) => v),
  callAfterExit: <T extends (n: number) => string>(x: T | null) => pipeSideEffect(x, when(isNil, notFound), (v) => v(1)),
};
declare const maybeCall: ((n: number) => 'a') | null;
export const usedAsTResults = {
  key: usedAsT.key(maybeItem, 'name'),
  keyIfElse: usedAsT.keyIfElse(maybeItem, 'id'),
  keyAfterStep: usedAsT.keyAfterStep(maybeItem, 'id'),
  keyAfterDefault: usedAsT.keyAfterDefault(maybeItem, 'id', { id: 1 }),
  keyAsync: usedAsT.keyAsync(maybeItem, 'id'),
  annotated: usedAsT.annotated(maybeItem),
  call: usedAsT.call(maybeCall),
  asIndex: usedAsT.asIndex(1 as number | null, ['a']),
  asIndexOfPromises: usedAsT.asIndexOfPromises(1 as number, []),
  callAfterExit: usedAsT.callAfterExit(maybeCall),
};
export type UsedAsTResults = Expect<
  Equal<
    typeof usedAsTResults,
    {
      key: string | null | undefined;
      keyIfElse: number | null;
      keyAfterStep: number | null;
      keyAfterDefault: number;
      keyAsync: Promise<number | null>;
      annotated: number | null;
      call: string | null;
      asIndex: Promise<string | null>;
      asIndexOfPromises: Promise<string | 1>;
      callAfterExit: string | SideEffect<number>;
    }
  >
>;

// The type parameter can be anything, also a string or a value that is never null.
const constrained = {
  text: <T extends string>(x: T | null) => pipe(x, unless(isNil, (v) => v.trim()), (v) => v),
  textLast: <T extends string>(x: T | null) => unless(isNil, (v) => v.trim(), x),
  textWhen: <T extends string>(x: T | null) => pipe(x, when(isNil, (v) => [v]), (v) => v),
  textOrNull: <T extends string | null>(x: T) => pipe(x, unless(isNil, (v) => v.trim()), (v) => v),
  count: <T extends number>(x: T | undefined) => pipe(x, ifElse(isNil, () => '-', (v) => v.toFixed()), (v) => v),
  flag: <T extends boolean>(x: T | null) => pipe(x, unless(isNil, (v) => !v), (v) => v),
  neverNil: <T extends HasId>(x: T) => pipe(x, unless(isNil, (v) => v.id), (v) => v),
  neverNilIfElse: <T extends HasId>(x: T) => pipe(x, ifElse(isNil, () => '-', (v) => [v]), (v) => v),
  neverNilText: <T extends string>(x: T) => pipe(x, when(isNil, () => 'd'), (v) => v),
  exitNeverNil: <T extends HasId>(x: T) => pipeSideEffect(x, when(isNil, notFound), (v) => v.id),
  property: <T extends HasId, K extends keyof T>(x: T | null, key: K) => pipeSideEffect(x, when(isNil, notFound), (v) => v[key]),
};
export const constrainedResults = {
  text: constrained.text(maybeSize),
  textLast: constrained.textLast(maybeSize),
  textWhen: constrained.textWhen(maybeSize),
  textOrNull: constrained.textOrNull(maybeSize),
  count: constrained.count(1 as 1 | undefined),
  flag: constrained.flag(true as boolean | null),
  neverNil: constrained.neverNil({ id: 1 } as Item),
  neverNilIfElse: constrained.neverNilIfElse({ id: 1 } as Item),
  neverNilText: constrained.neverNilText('s' as Size),
  exitNeverNil: constrained.exitNeverNil({ id: 1 } as Item),
  property: constrained.property(maybeItem, 'name'),
};
export type ConstrainedResults = Expect<
  Equal<
    typeof constrainedResults,
    {
      text: string | null;
      textLast: string | null;
      textWhen: Size | null[];
      textOrNull: string | null;
      count: string;
      flag: boolean | null;
      neverNil: number;
      neverNilIfElse: string | Item[];
      neverNilText: Size | 'd';
      exitNeverNil: number | SideEffect<number>;
      property: string | SideEffect<number> | undefined;
    }
  >
>;
// A T with an index signature keeps it.
export const indexed = <T extends Record<string, number>>(x: T | null) => pipeSideEffect(x, when(isNil, notFound), (v) => v['a']);
export const indexedIfElse = <T extends Record<string, number>>(x: T | null) => pipe(x, ifElse(isNil, () => 0, (v) => v['a']), (v) => v);
// A callback that returns a special case of what the guard names adds nothing to the type.
type Draft = Item & { draft: true };
declare const draft: Draft;
declare const itemOrText: Item | string;
declare const isItem: (value: Item | string) => value is Item;
export const absorbed = { unless: unless(isItem, () => draft, itemOrText), when: when((v: Item | string): v is string => typeof v === 'string', () => draft, itemOrText) };
export type Absorbed = Expect<Equal<typeof absorbed, { unless: Item; when: Item }>>;

// A guard that can never be true for the value, and a generic guard of your own.
declare const isWhatever: (value: unknown) => value is any;
declare const isPresent: <T>(value: T) => value is NonNullable<T>;
export const guardKinds = {
  neverTrue: when((v) => typeof v === 'string', (v) => [v], maybePost),
  neverTrueOther: ifElse((v) => typeof v === 'string', () => 0, (v) => ({ v }), maybePost),
  onlyUndefined: pipe(optionalName, when((v) => v === undefined, () => 0), (v) => v),
  onlyUndefinedUnless: pipe(optionalName, unless((v) => v === undefined, () => 0), (v) => v),
  onlyUndefinedIfElse: pipe(optionalName, ifElse((v) => v === undefined, (v) => ({ yes: v }), (v) => ({ no: v })), (v) => v),
  namesAny: when(isWhatever, (v) => [v], maybePost),
  namesAnyUnless: unless(isWhatever, () => 0, maybePost),
  namesAnyIfElse: ifElse(isWhatever, (v) => ({ yes: v }), () => 0, maybePost),
  ownGeneric: when(isPresent, (v: Post | null) => v)(maybePost),
  ownGenericUnless: unless(isPresent, () => 0)(maybePost),
  ownGenericIfElse: ifElse(isPresent, (v: Post | null) => [v], () => 0)(maybePost),
};
export type GuardKinds = Expect<
  Equal<
    typeof guardKinds,
    {
      neverTrue: Post | never[] | null;
      neverTrueOther: number | { v: Post | null };
      onlyUndefined: string | number | null;
      onlyUndefinedUnless: number | undefined;
      onlyUndefinedIfElse: { yes: undefined } | { no: string | null };
      namesAny: any[];
      namesAnyUnless: number | Post | null;
      namesAnyIfElse: number | { yes: any };
      ownGeneric: Post | null;
      ownGenericUnless: number | Post;
      ownGenericIfElse: number | (Post | null)[];
    }
  >
>;

// A guard that names T without null and undefined, saved in ifElse with an annotation: the last callback gets
// only null. Known limit: a value that is only `null` is not accepted.
declare const isDefined: <T>(value: T | null | undefined) => value is T;
export const definedOrNot = ifElse(isDefined, (_: Post | null) => 0, (v) => [v]);
export type DefinedOrNot = Expect<Equal<typeof definedOrNot, (value: Post | null) => number | null[]>>;
// @ts-expect-error No overload matches this call
export const onlyNullValue = ifElse(isDefined, () => 'x', (v) => [v], null);

// evolve reads the input of a transformation. complement(isNil) names none.
export const evolved = pipe({ name: 'a', nick: null as string | null }, evolve({ nick: complement(isNil) }), (v) => v);
export type EvolvedResult = Expect<Equal<(typeof evolved)['nick'], boolean>>;

// PRED-DC-9: the first step of a saved pipeline decides its input. A predicate there names no type.
export const firstSteps = {
  effect: pipeSideEffect(when(isNil, notFound), (v) => v)(maybePost),
  asyncEffect: pipeAsyncSideEffect(when(isNil, notFound), (v) => v)(maybePost),
  notAGuard: pipeSideEffect(when(isEmpty, notFound), (v) => v)(posts),
  plain: pipe(when(isNil, () => 'x'), (v) => v)(maybePost),
};
export type FirstSteps = Expect<
  Equal<
    typeof firstSteps,
    { effect: {} | SideEffect<number>; asyncEffect: Promise<{} | SideEffect<number>>; notAGuard: unknown; plain: {} | string }
  >
>;

// Known limit, the same as in 0.17.4. In a function with a type parameter, a type guard that is written in
// place must not name the part of the value without null.
export const genericOwnGuard = <T extends HasId>(x: T | null) =>
  // @ts-expect-error A type predicate's type must be assignable to its parameter's type
  pipe(x, when((v): v is null => v === null, () => 0), (v) => v);
// New: with a generic guard of your own, a callback that returns the value in something else. isNil is accepted.
export const genericGuardValue = <T extends HasId>(x: T | null) =>
  // @ts-expect-error No overload matches this call
  pipe(x, unless(isNullOf, (v) => [v]), (v) => v);
// One argument at a time leaves no value to read the type from.
export const oneByOne = pipe(maybePost, when(isNil)(() => 0), (v) => v);
export type OneByOne = Expect<Equal<typeof oneByOne, number | {}>>;
// TypeScript 5.5 and later read `(v) => v === 's'` as a type guard, so the result is narrower here too.
declare const size: Size;
export const inferredGuard = pipe(size, when((v) => v === 's', () => 'm'), (v) => v);
export type InferredGuard = Expect<Equal<typeof inferredGuard, 'm'>>;

// PRED-05: a type guard can name more than the value can be. The result keeps the types of the value.
interface Shape { size: number }
declare const isRecord: (value: unknown) => value is Record<string, unknown>;
declare const isObject: (value: unknown) => value is object;
declare const isString: (value: unknown) => value is string;
declare const isError: (value: unknown) => value is Error;
declare const textOrList: string | string[];
declare const textOrFrozen: string | readonly string[];
declare const sizeOrNumber: Size | number;
declare const postOrError: Post | Error;
declare const itemOrPosts: Post | Post[];
declare const shapeOrPost: Shape | Post | string;
export const wideGuards = {
  list: unless(Array.isArray, (v) => [v], textOrList),
  listSame: unless(Array.isArray, () => null, itemOrPosts),
  listInPipe: pipe(textOrList, unless((v) => Array.isArray(v), (v) => [v]), (v) => v),
  record: unless(isRecord, () => null, maybePost),
  recordInPipe: pipe(maybePost, unless((v) => isRecord(v), () => null), (v) => v),
  object: unless(isObject, () => null, maybePost),
  text: unless(isString, () => null, maybeSize),
  textOrNumber: unless(isString, (v) => v, sizeOrNumber),
  error: unless(isError, () => 0, postOrError),
  notGuarded: unless(isString, () => 0, maybePost),
  interface: unless(isRecord, () => null, shapeOrPost),
};
export type WideGuards = Expect<
  Equal<
    typeof wideGuards,
    {
      list: string[];
      listSame: Post[] | null;
      listInPipe: string[];
      record: Post | null;
      recordInPipe: Post | null;
      object: Post | null;
      text: Size | null;
      textOrNumber: Size | number;
      error: number | Error;
      notGuarded: number | (Post & string);
      interface: Post | (Shape & Record<string, unknown>) | null;
    }
  >
>;
// No any[] from Array.isArray, also where it cannot name the array: a readonly one, or unknown.
declare const isBranded: (value: unknown) => value is { brand: 'id' };
declare const textOrDate: string | Date;
declare const isSizeOrZero: (value: unknown) => value is Size | 0;
export const wideLists = {
  readonly: unless(Array.isArray, () => null, textOrFrozen),
  unknown: unless(Array.isArray, () => null, something),
  noList: unless(Array.isArray, () => null, maybePost)?.id,
  brand: unless(isBranded, () => null, 'a' as string),
  brandOrDate: unless(isBranded, () => null, textOrDate),
  literal: unless(isSizeOrZero, () => null, maybeName),
};
export type WideLists = Expect<
  Equal<
    typeof wideLists,
    {
      readonly: readonly string[] | null;
      unknown: readonly unknown[] | null;
      noList: string | undefined;
      brand: (string & { brand: 'id' }) | null;
      brandOrDate: ((string | Date) & { brand: 'id' }) | null;
      literal: Size | null;
    }
  >
>;
export const wideInGeneric = <T extends Post>(x: T | null) => unless(isRecord, () => null, x);
export const wideInGenericCall = wideInGeneric(maybePost);
export type WideInGenericCall = Expect<Equal<typeof wideInGenericCall, Post | null>>;

// PRED-01: guard takes a predicate too, and a default value.
export const guards = {
  pipe: pipe(maybeName, guard(complement(isNil), 'anon'), (v) => v),
  pipeEmpty: pipe(posts, guard(complement(isEmpty), [{ id: '0', title: '' }]), (v) => v),
  valueLast: guard(complement(isNil), 'anon', maybeName),
  saved: guard(complement(isNil), 'anon')(maybeName),
  savedEmpty: guard(complement(isEmpty), [0])([1]),
  savedType: guard(isType('string'), 'x')(1),
  savedPath: guard(hasPath(['a']), { a: 1 })({ b: 1 }),
  savedEquals: guard(equals(1), 1)(2),
  oneByOne: guard(complement(isNil))('anon')(maybeName),
  oneByOneOther: guard(isType('string'))('x')(1),
  oneByOnePipe: pipe(maybeName, guard(complement(isNil))('anon'), (v) => v),
  own: guard((v: string | null) => v !== null, 'x')(maybeName),
};
export type Guards = Expect<
  Equal<
    typeof guards,
    {
      pipe: string;
      pipeEmpty: Post[];
      valueLast: string;
      saved: string;
      savedEmpty: number[];
      savedType: string | number;
      savedPath: { a: number } | { b: number };
      savedEquals: number;
      oneByOne: string;
      oneByOneOther: string | number;
      oneByOnePipe: string;
      own: string;
    }
  >
>;
// The default must still fit when the predicate names the type.
// @ts-expect-error Argument of type 'number' is not assignable
export const guardMismatch = guard((v: string) => v !== '', 0);
// @ts-expect-error Argument of type 'number' is not assignable
export const guardMismatchInPipe = pipe(maybeName, guard((v) => v !== null, 0), (v) => v);

// A helper that is saved without a value has no type to give to its callbacks. Write the type of the
// function, or a predicate with a type.
// @ts-expect-error Property 'toFixed' does not exist
export const savedUntyped = ifElse(isNil, () => '-', (v) => v.toFixed());
export const savedTyped: (value: number | null) => string = ifElse(isNil, () => '-', (v) => v.toFixed());
export const savedPredicate = ifElse((v: number | null) => v === null, () => '-', (v) => v.toFixed());
export type SavedPredicate = Expect<Equal<typeof savedPredicate, (value: number | null) => string>>;

// isNil narrows outside of the helpers too. A value that cannot be null is never in that branch.
export const narrowed = (value?: string) => {
  if (isNil(value)) return 0;
  return value.length;
};
export const impossible = (post: Post) => {
  // @ts-expect-error Property 'id' does not exist on type 'never'
  if (isNil(post)) return post.id;
  return post.id;
};

// A non-nullish value may still be a primitive after an object guard fails (#29).
type MaybeValue = {} | null;
declare const maybeValue: MaybeValue;
declare const isObjectValue: (v: MaybeValue) => v is object;
declare const checksObject: (v: unknown) => v is object;
const otherValues = {
  inverted: filter(complement(isObjectValue), [maybeValue]),
  wide: partition(checksObject, [maybeValue])[1],
  ifElse: pipe(maybeValue, ifElse(isObjectValue, () => null, (rest) => rest)),
  when: pipe(maybeValue, when(isObjectValue, () => null)),
  unless: pipe(maybeValue, unless(isObjectValue, (rest) => {
    const check: Expect<Equal<typeof rest, MaybeValue>> = true;
    return check;
  })),
  partition: partition(isObjectValue, [maybeValue])[1],
  curried: partition(isObjectValue)([maybeValue])[1],
};
export type ObjectGuardRest = [
  Expect<Equal<typeof otherValues.inverted, MaybeValue[]>>,
  Expect<Equal<typeof otherValues.wide, MaybeValue[]>>,
  Expect<Equal<typeof otherValues.ifElse, MaybeValue>>,
  Expect<Equal<typeof otherValues.when, MaybeValue>>,
  Expect<Equal<typeof otherValues.partition, MaybeValue[]>>,
  Expect<Equal<typeof otherValues.curried, MaybeValue[]>>,
];
