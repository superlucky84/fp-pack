import type { PredicateContext as Context } from './predicateContext';
import curry from '../composition/curry';
import type { GuardRest } from '../composition/kept';
import type { Received } from '../composition/pipeCheck';

type Predicate<T> = (value: T) => boolean;
// One overload family serves type guards and plain predicates. Separate guard
// overloads were tried first and, when rejected, left callbacks typed as never
// (false side) or inline generic callbacks such as tap(...) typed as unknown.
type Rest<T, S> = [GuardRest<T, S>] extends [never] ? T : GuardRest<T, S>;
// isNil has its own branch. Inside a function with a type parameter TypeScript does not replace that
// parameter in P, so a type read from P would stay unresolved for the callers of the function.
type Guard<S> = (value: any) => value is S;
// What a guard for null or undefined names: [null], [undefined], both, or [never] when the value can be
// neither. A generic guard of your own ends in `false`: its type is read from P. So does every guard
// without strictNullChecks, where null belongs to every type.
type Names<P> = null extends 'none' ? false : P extends Guard<null | undefined>
  ? P extends Guard<'none'>
    ? P extends <V>(value: V) => boolean ? Others<P> : [never]
    : P extends Guard<null> ? [null] : P extends Guard<undefined> ? [undefined] : [null | undefined]
  : Others<P>;
// [{}] for a guard that names all but null and undefined, such as complement(isNil). The first two questions
// are for a generic guard: of 'a' | null | undefined it names 'a', and it is not a guard for `any`. The last
// one is for a guard that has the type of the value already. A and S are both read from P: in a function with
// a type parameter TypeScript can compare them only with each other. `Function` lets every P in.
type Is<A, B> = (<G>() => G extends A ? 1 : 2) extends (<G>() => G extends B ? 1 : 2) ? true : false;
type Others<P> = P extends Guard<{}>
  ? P extends (value: 'a' | null | undefined) => value is 'a'
    ? P extends (value: 'a' | 'b') => value is 'a' ? false : [{}]
    : P extends ((value: infer A) => unknown) | Guard<infer S> | Function
      ? Is<A & {}, S> extends true ? [{}] : false
      : false
  : false;
// The part of T that a guard for S accepts. A guard can name more than T: Array.isArray names any[],
// and `any` or Record<string, unknown> must not replace the type of the value.
type Named<S> = S extends readonly (infer E)[] ? (0 extends 1 & E ? readonly unknown[] : S) : S;
type Primitive = string | number | bigint | boolean | symbol | null | undefined;
type Matching<T, S> = T extends S ? T : S extends T ? S : never;
type Overlap<T, S> = T extends S ? T : S extends T ? S : T extends Primitive ? never : T & S;
// As TypeScript narrows: if no member of T matches, each may still be S, for example a branded string.
type Narrowed<T, S> = [Matching<T, Named<S>>] extends [never]
  ? T & Named<S>
  : [S] extends [T]
    ? Matching<T, Named<S>>
    : Overlap<T, Named<S>>;
// Whether the value can be N, null or undefined. It is asked of the parameter of P, which has an answer at once,
// also in a function with a type parameter. A method is compared in both directions: Rest does not hold N.
type Can<P, N, Rest> = P extends (value: N) => unknown ? N : P extends { take(value: Rest): unknown }['take'] ? never : N;
type Possible<P> = Can<P, null, {} | undefined> | Can<P, undefined, {} | null>;
type Passed<T, P> = Names<P> extends [infer N] ? T & N : P extends Guard<infer S> ? Narrowed<T, S> : T;
// Received keeps the rest one type in a function with a type parameter. Of a bare `T & {}` TypeScript reads
// only the constraint of T, and `v[key]` with a `K extends keyof T` would not compile.
type Failed<T, P> = Names<P> extends [infer N]
  ? [{}] extends [N]
    ? [T & Possible<P>] extends [never] ? T : T & Possible<P>
    : Received<(T & {}) | (T & Exclude<Possible<P>, N>)>
  : P extends Guard<infer S> ? Rest<T, S> : T;
// Not an inference site: a callback such as (v: Post) => ... does not decide T. NoInfer would
// stay visible in the result of a callback that returns its parameter.
// The index is 0 either way. It has to ask for P: TypeScript does not look for T in a type that waits for P.
type Given<T, P> = [T][[P] extends [never] ? 0 : 0];
// For a function inside of another call, some((p) => ...) as the predicate or map((p) => ...) as a callback, TypeScript
// asks what is wanted here before it has read the predicate. P is `never` then. Such a predicate takes nothing from T,
// and each type here answers without P.
type Open<P> = [P] extends [never] ? unknown : P;
type Asked<T, P> = [P] extends [never] ? Predicate<Given<T, P>> : P;
// Whether T is `any`. Answer is what the caller hopes for: for a type parameter it is `false` at once either way,
// where a plain conditional type would stay in the written type and double it at every step. P is there to
// wait: without it the answer would be given for the T of the signature, before a call says what T is.
type IsAny<T, P, Answer> = (<G>() => G extends (P extends (value: never) => unknown ? { is: 0 extends 1 & T ? true : false } : never) ? 1 : 2) extends
  (<G>() => G extends { is: Answer } ? 1 : 2) ? true : false;
// The callback returns a T, or `any`: that is what the result is then, for example after JSON.parse. Without a
// type guard T is all there is to say. With one, a callback that returns no more than the rest of the value
// adds nothing.
type Same<T, P, R> = IsAny<R, P, true> extends true
  ? R
  : P extends Guard<any>
    ? IsAny<T, P, false> extends true
      ? [R] extends [Passed<T, P>] ? Passed<T, P> : Passed<T, P> | R
      : Passed<T, P> | R
    : T;

// Without a value to go by, the annotation of a callback says what T is. F, R and P have no
// default, so that a call with explicit type arguments does not use this signature. A callback that is
// `any` says nothing and is left to the other signatures as well.
type Annotated<F> = F extends (value: infer A) => unknown ? A : unknown;
type NotAny<F> = 0 extends 1 & F ? never : unknown;

// The first signatures without a value take T from the place of the call: a pipe knows its value, and a predicate for
// more than that says nothing new. If the place says nothing, they have to be out before TypeScript types a
// callback for them. Their parameter `none` is there for this: one argument is missing then. An editor shows its name.
// Explicit type arguments leave T `unknown`, so they mean what they did.
type Unfit = { none: never };
type Unsaid<T> = Is<T, { is: never }> | Is<T, { is: unknown }>;
type Placed<T, P> = true extends Unsaid<P extends unknown ? { is: T } : never> ? [onlyWhereTheValueIsKnown: Unfit] : [];
// A generic guard, such as <V>(value: V | undefined) => value is V, is for the other signatures as well. There
// TypeScript fills in V first. A guard is generic if it is not the same as one with its types written out.
type Generic<P> = P extends Guard<any>
  ? P extends (value: infer A) => unknown
    ? P extends Guard<infer S extends A> ? Is<P, (value: A) => value is S> extends true ? false : true : true
    : false
  : false;
type First<T, P> = [P] extends [never] ? Predicate<Given<T, P>> : Generic<P> extends true ? Unfit : P;
// What the place wants back does not say what T is: when(isNil, () => '') gives a string and takes null as well. It only
// keeps `() => 'a'` from becoming a string while TypeScript looks at these signatures. Nothing is a Hint.
type Hint<T, P, D> = D & Placed<T, P>[number];
type Result<D, P, R> = P extends unknown ? R : D;

type Unless = {
  <P extends Predicate<T>, R extends NoInfer<T> | Hint<T, P, D>, D, T = unknown>(predicate: First<T, P>, fn: (value: Given<Failed<Context<T, P>, P>, P>) => R, ...none: Placed<T, P>): (value: T) => Result<D, P, Same<Given<Context<T, P>, P>, P, R>>;
  <P extends Predicate<T>, R, T = unknown>(predicate: First<T, P>, fn: (value: Given<Failed<Context<T, P>, P>, P>) => R, ...none: Placed<T, P>): (value: T) => Given<Passed<Context<T, P>, P>, P> | R;
  <T, P extends Predicate<T> = Predicate<T>>(predicate: Open<P> & Predicate<T>): <R>(fn: (value: Failed<T, P>) => R) => (value: T) => Passed<T, P> | R;
  // Given in the result: `const name: string = pipe(maybeName, unless(...))` must not decide T either.
  <T, P extends Predicate<T> = Predicate<T>, R extends NoInfer<T> = NoInfer<T>>(predicate: Open<P> & Predicate<T>, fn: (value: Given<Failed<T, P>, P>) => R): (value: T) => Same<Given<T, P>, P, R>;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: Open<P> & Predicate<T>, fn: (value: Given<Failed<T, P>, P>) => R): (value: T) => Passed<T, P> | R;
  <T, P extends Predicate<T> = Predicate<T>, R extends NoInfer<T> = NoInfer<T>>(predicate: Open<P> & Predicate<T>, fn: (value: Given<Failed<T, P>, P>) => R, value: T): Same<T, P, R>;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: Open<P> & Predicate<T>, fn: (value: Given<Failed<T, P>, P>) => R, value: T): Passed<T, P> | R;
  // Try named handlers after the contextual signatures. Exclude cannot
  // simplify an open type parameter, so handle the null test explicitly.
  <T, S extends T, R>(
    predicate: (v: NoInfer<T>) => v is S,
    fn: (v: Exclude<NoInfer<T>, S>) => R,
    ...none: unknown extends T ? [never] : []
  ): (value: T) => S | R;
  <T, R, P extends Predicate<T>>(
    predicate: P & ((v: T) => v is T & null) & (P extends Guard<never> ? never : unknown),
    fn: (v: NoInfer<T> & ({} | undefined)) => R
  ): (value: T) => (T & null) | R;
  // For a generic guard such as isNil. TypeScript first looks at the call without reading it, and
  // P & Predicate<T> would then reject a callback that takes only a part of T.
  <F, R, P extends Predicate<T>, T = Annotated<F>>(predicate: Asked<T, P>, fn: F & NotAny<F> & ((value: Given<Failed<T, P>, P>) => R)): (value: T) => Passed<T, P> | R;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: Asked<T, P>, fn: (value: Given<Failed<T, P>, P>) => R, value: T): Passed<T, P> | R;
  <T, R, P extends Function>(
    predicate: P & (Is<P, <V>(v: V) => v is Extract<V, null | undefined>> extends true ? unknown : never),
    fn: (v: Received<NoInfer<T> & {}>) => R
  ): (value: T) => R | (T & (null | undefined));
  // Explicit <T, R> type arguments from earlier versions.
  <T, R>(predicate: (value: T) => boolean): (fn: (value: T) => R) => (value: T) => T | R;
  <T, R>(predicate: (value: T) => boolean, fn: (value: T) => R): (value: T) => T | R;
  <T, R>(predicate: (value: T) => boolean, fn: (value: T) => R, value: T): T | R;
};

/**
 * unless - 조건이 false일 때만 적용
 */
function unless<T>(predicate: (value: T) => boolean, fn: (value: T) => T, value: T): T {
  return predicate(value) ? value : fn(value);
}

const curriedUnless = curry(unless) as Unless;
export default curriedUnless;
