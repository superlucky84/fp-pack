import { complement, cond, evolve, filter, guard, ifElse, isNil, pipe, pipeAsync, pipeSideEffect, SideEffect, unless, when } from '../../index';

// PRED-05: also for a project without `strictNullChecks`, where `null` belongs to every type and isNil
// names nothing that TypeScript can use. scripts/check-packed-pipe.mjs compiles this file that way, and
// once more with `strict: false`.
type Post = { id: string };
type Typed<T, V> = 0 extends 1 & T ? never : [T] extends [V] ? T : never;
declare const post: Post;
const stop = () => SideEffect.of(() => 1);
const typed = <V,>() => <T,>(value: Typed<T, V> & T): T => value;

export const loose = [
  typed<Post | SideEffect<number>>()(pipeSideEffect(post, when(isNil, stop), (v) => v)),
  typed<string>()(pipe(post, unless(isNil, (v) => v.id), (v) => v)),
  typed<string | number>()(pipe(post, ifElse(isNil, () => 0, (v) => v.id), (v) => v)),
  typed<Post>()(guard(complement(isNil), post)(post)),
  typed<Post[]>()(pipe([post], filter(complement(isNil)))),
  typed<string>()(pipe((v: Post) => v, (v) => v.id)(post)),
  typed<boolean>()(evolve({ id: complement(isNil) })(post).id),
];
// An annotation after a generic async step: with `strictFunctionTypes` off it must not decide what that step returns.
declare const load: <T>(value: T) => Promise<T>;
export const looseAsync: Promise<string>[] = [
  pipeAsync(post, load, (v: Post) => v.id),
  (<T extends Post>(x: T) => pipeAsync(x, load, (v: Post) => v.id))(post),
  pipeAsync<Post, Post, string>(post, load, (v) => v.id),
];
// A Promise of another type than the value.
export const looseOtherPromise: Promise<string | number> = pipeAsync(post, when((v: Post) => v.id === '', async () => 0), (v) =>
  typeof v === 'number' ? v : v.id
);
export const looseGeneric = {
  unless: <T extends Post>(x: T) => pipe(x, unless(isNil, (v) => v.id), (v) => v),
  unlessLast: <T extends Post>(x: T) => unless(isNil, (v) => v.id, x),
  whenValue: <T extends Post>(x: T) => pipe(x, when(isNil, (v) => [v]), (v) => v),
  ifElse: <T extends Post>(x: T) => pipe(x, ifElse(isNil, () => 0, (v) => v.id), (v) => v),
  ifElseLast: <T extends Post>(x: T) => ifElse(isNil, (v) => [v], (v) => ({ v }), x),
  exit: <T extends Post>(x: T) => pipeSideEffect(x, when(isNil, stop), (v) => v.id),
  exits: <T extends Post>(x: T) => pipeSideEffect(x, when(isNil, stop), when(isNil, stop), (v) => v.id),
  returned: <T,>(x: T, f: (v: T) => T): T => when(isNil, f)(x),
  compact: <T,>(xs: T[]): T[] => pipe(xs, filter(complement(isNil))),
  notNil: <T extends Post>(x: T) => pipe(x, when(complement(isNil), (v) => v.id), (v) => v),
  notNilLast: <T extends Post>(x: T) => unless(complement(isNil), (v) => v.id, x),
};

const notNil = complement(isNil);
export const looseNotNil = [
  typed<Post>()(pipe(post, unless(notNil, () => post), (v) => v)),
  typed<string | Post>()(pipe(post, when(notNil, (v) => v.id), (v) => v)),
  typed<string>()(pipe(post, ifElse(notNil, (v) => v.id, (v) => v.id), (v) => v)),
  typed<(string | Post)[]>()([looseGeneric.notNil(post), looseGeneric.notNilLast(post)]),
];

// Without `strictNullChecks` the callback of isNil gets `null`, with it a Post is never null.
export const looseCallback = looseGeneric.ifElseLast(post);
type Nil = null extends 'none' ? null : never;
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
export const looseCallbackType: Equal<typeof looseCallback, Nil[] | { v: Post }> = true;
// complement(isNil) says nothing about the type there: the other side is a Post, and not `never`.
type Other = null extends 'none' ? Post : never;
export const looseOtherSide = (v: Post) => (notNil(v) ? null : { v });
export const looseOtherSideType: Equal<ReturnType<typeof looseOtherSide>, { v: Other } | null> = true;

// guard and cond. As in ifElse, the callback of isNil gets `null` without `strictNullChecks`.
declare const text: string;
export const looseGuardCond = {
  guard: typed<string>()(pipe(text, guard(complement(isNil), 'anon'), (v) => v)),
  guardCallback: typed<string>()(guard((v) => v !== null, 'anon', text)),
  guardGeneric: <T extends Post>(x: T, d: T) => guard(complement(isNil), d, x).id,
  guardReturned: <T,>(x: T, d: T): T => guard((v) => v !== null, d, x),
  cond: typed<string | undefined>()(pipe(post, cond([[isNil, () => ''], [() => true, (v) => v.id]]), (v) => v)),
  condNotNil: typed<string | Post | undefined>()(pipe(post, cond([[notNil, (v) => v.id], [() => true, (v) => v]]), (v) => v)),
  condGeneric: <T extends Post>(x: T) => pipe(x, cond([[isNil, () => ''], [() => true, (v) => v.id]]), (v) => v),
};
export const looseCondCallback = pipe(post, cond([[isNil, (v) => [v]], [() => true, (v) => ({ v })]]));
type CondCallback = null extends 'none' ? null[] | { v: Post } : undefined[] | null[] | Post[] | { v: Post } | undefined;
export const looseCondCallbackFits: CondCallback = looseCondCallback;
