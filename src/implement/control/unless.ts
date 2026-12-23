import curry from '../composition/curry';

type Predicate<T> = (value: T) => boolean;
// One overload family serves type guards and plain predicates. Separate guard
// overloads were tried first and, when rejected, left callbacks typed as never
// (false side) or inline generic callbacks such as tap(...) typed as unknown.
type Rest<T, S> = [Exclude<T, S>] extends [never] ? T : Exclude<T, S>;
// isNil has its own branch. Inside a function with a type parameter TypeScript does not replace that
// parameter in P, so a type read from P would stay unresolved for the callers of the function.
type Guard<S> = (value: any) => value is S;
type NamesNil<P> = P extends Guard<null> | Guard<undefined> ? false : P extends Guard<null | undefined> ? true : false;
type Nil<T> = 0 extends 1 & T ? null | undefined : T & (null | undefined);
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
type Passed<T, P> = NamesNil<P> extends true ? Nil<T> : P extends Guard<infer S> ? Narrowed<T, S> : T;
type Failed<T, P> = NamesNil<P> extends true ? Exclude<T, null | undefined> : P extends Guard<infer S> ? Rest<T, S> : T;
// Not an inference site: a callback such as (v: Post) => ... does not decide T. NoInfer would
// stay visible in the result of a callback that returns its parameter.
type Given<T, P> = [T][P extends any ? 0 : never];
// The callback returns a T. Without a type guard that is all there is to say.
type Same<T, P, R> = P extends Guard<any>
  ? [R] extends [Passed<T, P>] ? Passed<T, P> : Passed<T, P> | R
  : T;

type Unless = {
  <T, P extends Predicate<T> = Predicate<T>>(predicate: P & Predicate<T>): <R>(fn: (value: Failed<T, P>) => R) => (value: T) => Passed<T, P> | R;
  <T, P extends Predicate<T> = Predicate<T>, R extends NoInfer<T> = NoInfer<T>>(predicate: P & Predicate<T>, fn: (value: Given<Failed<T, P>, P>) => R): (value: T) => Same<T, P, R>;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: P & Predicate<T>, fn: (value: Given<Failed<T, P>, P>) => R): (value: T) => Passed<T, P> | R;
  <T, P extends Predicate<T> = Predicate<T>, R extends NoInfer<T> = NoInfer<T>>(predicate: P & Predicate<T>, fn: (value: Given<Failed<T, P>, P>) => R, value: T): Same<T, P, R>;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: P & Predicate<T>, fn: (value: Given<Failed<T, P>, P>) => R, value: T): Passed<T, P> | R;
  // For a generic guard such as isNil. TypeScript first looks at the call without reading it, and
  // P & Predicate<T> would then reject a callback that takes only a part of T.
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: P, fn: (value: Given<Failed<T, P>, P>) => R): (value: T) => Passed<T, P> | R;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: P, fn: (value: Given<Failed<T, P>, P>) => R, value: T): Passed<T, P> | R;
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
