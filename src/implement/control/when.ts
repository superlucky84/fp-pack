import curry from '../composition/curry';

type Predicate<T> = (value: T) => boolean;
// One overload family serves type guards and plain predicates. Separate guard
// overloads were tried first and, when rejected, left inline generic callbacks
// such as tap(...) typed as unknown.
// isNil has its own branch. Inside a function with a type parameter TypeScript does not replace that
// parameter in P, so a type read from P would stay unresolved for the callers of the function.
type Guard<S> = (value: any) => value is S;
// What a guard for null or undefined names: [null], [undefined], both, or [never] when the value can be
// neither. A generic guard of your own ends in `false`: its type is read from P. So does every guard
// without strictNullChecks, where null belongs to every type.
type Names<P> = null extends 'none' ? false : P extends Guard<null | undefined>
  ? P extends Guard<'none'>
    ? P extends <V>(value: V) => boolean ? false : [never]
    : P extends Guard<null> ? [null] : P extends Guard<undefined> ? [undefined] : [null | undefined]
  : false;
type Passed<T, P> = Names<P> extends [infer N] ? T & N : P extends Guard<infer S> ? S : T;
type Failed<T, P> = Names<P> extends [infer N]
  ? Exclude<T, null | undefined> | (T & Exclude<null | undefined, N>)
  : P extends Guard<infer S> ? Exclude<T, S> : T;
// Not an inference site: a callback such as (v: Post) => ... does not decide T. NoInfer would
// stay visible in the result of a callback that returns its parameter.
type Given<T, P> = [T][P extends any ? 0 : never];
// The callback returns a T. Without a type guard that is all there is to say.
type Same<T, P, R> = P extends Guard<any>
  ? [R] extends [Failed<T, P>] ? Failed<T, P> : Failed<T, P> | R
  : T;

// Without a value to go by, the annotation of a callback says what T is. F, R and P have no
// default, so that a call with explicit type arguments does not use this signature. A callback that is
// `any` says nothing and is left to the other signatures as well.
type Annotated<F> = F extends (value: infer A) => unknown ? A : unknown;
type NotAny<F> = 0 extends 1 & F ? never : unknown;

type When = {
  <T, P extends Predicate<T> = Predicate<T>>(predicate: P & Predicate<T>): <R>(fn: (value: Passed<T, P>) => R) => (value: T) => Failed<T, P> | R;
  <T, P extends Predicate<T> = Predicate<T>, R extends NoInfer<T> = NoInfer<T>>(predicate: P & Predicate<T>, fn: (value: Given<Passed<T, P>, P>) => R): (value: T) => Same<T, P, R>;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: P & Predicate<T>, fn: (value: Given<Passed<T, P>, P>) => R): (value: T) => Failed<T, P> | R;
  <T, P extends Predicate<T> = Predicate<T>, R extends NoInfer<T> = NoInfer<T>>(predicate: P & Predicate<T>, fn: (value: Given<Passed<T, P>, P>) => R, value: T): Same<T, P, R>;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: P & Predicate<T>, fn: (value: Given<Passed<T, P>, P>) => R, value: T): Failed<T, P> | R;
  // For a generic guard such as isNil. TypeScript first looks at the call without reading it, and
  // P & Predicate<T> would then reject a callback that takes only a part of T.
  <F, R, P extends Predicate<T>, T = Annotated<F>>(predicate: P, fn: F & NotAny<F> & ((value: Given<Passed<T, P>, P>) => R)): (value: T) => Failed<T, P> | R;
  <T, P extends Predicate<T> = Predicate<T>, R = unknown>(predicate: P, fn: (value: Given<Passed<T, P>, P>) => R, value: T): Failed<T, P> | R;
  // Explicit <T, R> type arguments from earlier versions.
  <T, R>(predicate: (value: T) => boolean): (fn: (value: T) => R) => (value: T) => T | R;
  <T, R>(predicate: (value: T) => boolean, fn: (value: T) => R): (value: T) => T | R;
  <T, R>(predicate: (value: T) => boolean, fn: (value: T) => R, value: T): T | R;
};

/**
 * when - 조건이 true일 때만 적용
 */
function when<T>(predicate: (value: T) => boolean, fn: (value: T) => T, value: T): T {
  return predicate(value) ? fn(value) : value;
}

const curriedWhen = curry(when) as When;
export default curriedWhen;
