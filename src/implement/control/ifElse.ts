import curry from '../composition/curry';
import type { Kept } from '../composition/kept';
import type { Received } from '../composition/pipeCheck';

type Predicate<T> = (value: T) => boolean;
// One overload family serves type guards and plain predicates. Separate guard
// overloads were tried first and, when rejected, left callbacks typed as never
// (false side) or inline generic callbacks such as tap(...) typed as unknown.
type Rest<T, S> = [Exclude<T, S>] extends [never] ? T : Exclude<T, S>;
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
// Whether the value can be N, null or undefined. It is asked of the parameter of P, which has an answer at once,
// also in a function with a type parameter. A method is compared in both directions: Rest does not hold N.
type Can<P, N, Rest> = P extends (value: N) => unknown ? N : P extends { take(value: Rest): unknown }['take'] ? never : N;
type Possible<P> = Can<P, null, {} | undefined> | Can<P, undefined, {} | null>;
type Passed<T, P> = Names<P> extends [infer N]
  ? [{}] extends [N] ? Received<T & {}> : T & N
  : P extends Guard<infer S> ? Kept<T, S, P> : T;
// Received keeps the rest one type in a function with a type parameter. Of a bare `T & {}` TypeScript reads
// only the constraint of T, and `v[key]` with a `K extends keyof T` would not compile.
type Failed<T, P> = Names<P> extends [infer N]
  ? [{}] extends [N]
    ? [T & Possible<P>] extends [never] ? T : T & Possible<P>
    : Received<(T & {}) | (T & Exclude<Possible<P>, N>)>
  : P extends Guard<infer S> ? Rest<T, S> : T;
// Not an inference site: a callback such as (v: Post) => ... does not decide T. NoInfer would
// stay visible in the result of a callback that returns its parameter.
type Given<T, P> = [T][P extends any ? 0 : never];

// Without a value to go by, the annotation of a callback says what T is. F, RTrue, RFalse and P
// have no default, so that a call with explicit type arguments does not use this signature.
type Annotated<F> = F extends (value: infer A) => unknown ? A : unknown;

type IfElse = {
  <T, P extends Predicate<T> = Predicate<T>>(
    predicate: P & Predicate<T>
  ): <RTrue>(
    onTrue: (value: Passed<T, P>) => RTrue
  ) => <RFalse>(onFalse: (value: Failed<T, P>) => RFalse) => (value: T) => RTrue | RFalse;
  <T, P extends Predicate<T> = Predicate<T>, RTrue = unknown>(
    predicate: P & Predicate<T>,
    onTrue: (value: Passed<T, P>) => RTrue
  ): <RFalse>(onFalse: (value: Failed<T, P>) => RFalse) => (value: T) => RTrue | RFalse;
  <T, P extends Predicate<T> = Predicate<T>, RTrue = unknown, RFalse = unknown>(
    predicate: P & Predicate<T>,
    onTrue: (value: Given<Passed<T, P>, P>) => RTrue,
    onFalse: (value: Given<Failed<T, P>, P>) => RFalse
  ): (value: T) => RTrue | RFalse;
  <T, P extends Predicate<T> = Predicate<T>, RTrue = unknown, RFalse = unknown>(
    predicate: P & Predicate<T>,
    onTrue: (value: Given<Passed<T, P>, P>) => RTrue,
    onFalse: (value: Given<Failed<T, P>, P>) => RFalse,
    value: T
  ): RTrue | RFalse;
  // For a generic guard such as isNil. TypeScript first looks at the call without reading it, and
  // P & Predicate<T> would then reject a callback that takes only a part of T.
  <F, RTrue, RFalse, P extends Predicate<T>, T = Annotated<F>>(
    predicate: P,
    onTrue: F & ((value: Given<Passed<T, P>, P>) => RTrue),
    onFalse: (value: Given<Failed<T, P>, P>) => RFalse
  ): (value: T) => RTrue | RFalse;
  <T, P extends Predicate<T> = Predicate<T>, RTrue = unknown, RFalse = unknown>(
    predicate: P,
    onTrue: (value: Given<Passed<T, P>, P>) => RTrue,
    onFalse: (value: Given<Failed<T, P>, P>) => RFalse,
    value: T
  ): RTrue | RFalse;
  // Explicit <T, RTrue, RFalse> type arguments from earlier versions.
  <T, RTrue, RFalse>(
    predicate: (value: T) => boolean,
    onTrue: (value: T) => RTrue,
    onFalse: (value: T) => RFalse
  ): (value: T) => RTrue | RFalse;
  <T, RTrue, RFalse>(
    predicate: (value: T) => boolean,
    onTrue: (value: T) => RTrue,
    onFalse: (value: T) => RFalse,
    value: T
  ): RTrue | RFalse;
  <T, RTrue, RFalse>(
    predicate: (value: T) => boolean
  ): (onTrue: (value: T) => RTrue) => (onFalse: (value: T) => RFalse) => (value: T) => RTrue | RFalse;
  <T, RTrue, RFalse>(
    predicate: (value: T) => boolean,
    onTrue: (value: T) => RTrue
  ): (onFalse: (value: T) => RFalse) => (value: T) => RTrue | RFalse;
};

/**
 * ifElse - 조건에 따라 다른 함수 실행
 */
function ifElse<T, RTrue, RFalse>(
  predicate: (value: T) => boolean,
  onTrue: (value: T) => RTrue,
  onFalse: (value: T) => RFalse,
  value: T
): RTrue | RFalse {
  return predicate(value) ? onTrue(value) : onFalse(value);
}

const curriedIfElse = curry(ifElse) as IfElse;
export default curriedIfElse;
