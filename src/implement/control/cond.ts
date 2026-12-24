import type { Received } from '../composition/pipeCheck';

type Predicate<T> = (value: T) => boolean;
type Guard<S> = (value: any) => value is S;
type Is<A, B> = (<G>() => G extends A ? 1 : 2) extends (<G>() => G extends B ? 1 : 2) ? true : false;
// In a function with a type parameter a question about it must have its answer at once: the type of the result could
// not be used there otherwise. X waits for the call, and its answer is not `true` for a type parameter.
type Yes<X> = Is<X, { is: true }>;
// What a guard for null or undefined names, or a guard for all but these, such as complement(isNil): {}. Asked with
// fixed types, because the S of a generic guard cannot be read from P. `false` for every other guard, and without
// strictNullChecks, where null belongs to every type.
type Names<P> = null extends 'none' ? false : P extends Guard<null | undefined>
  ? P extends Guard<'none'>
    ? P extends <V>(value: V) => boolean ? Others<P> : [never]
    : P extends Guard<null> ? [null] : P extends Guard<undefined> ? [undefined] : [null | undefined]
  : Others<P>;
// A guard for `any` says yes to everything: 'a' | 'b' takes it out. {} | null is for a guard such as
// <V>(value: V | undefined) => value is V. The last question is for a guard that has the type of the value already.
type Others<P> = P extends Guard<{}>
  ? P extends (value: 'a' | 'b') => value is 'a' ? false
    : P extends (value: 'a' | null | undefined) => value is 'a' ? [{}]
    : P extends (value: 'a' | undefined) => value is 'a' ? [{} | null]
    : P extends (value: 'a' | null) => value is 'a' ? [{} | undefined]
    : P extends ((value: infer A) => unknown) | Guard<infer S> | Function
      ? Is<A & {}, S> extends true ? [{}] : false
      : false
  : false;
// The part of T that a guard for S accepts, as TypeScript narrows. A guard can name more than T: Array.isArray
// names any[], and `any` or Record<string, unknown> must not replace the type of the value. If no member of T
// matches, each may still be S, for example a branded string.
type Named<S> = S extends readonly (infer E)[] ? (0 extends 1 & E ? readonly unknown[] : S) : S;
type Primitive = string | number | bigint | boolean | symbol | null | undefined;
type Matching<T, S> = T extends S ? T : S extends T ? S : never;
type Overlap<T, S, All = T> = T extends S
  ? T
  : S extends T ? S : T extends Primitive ? never : S extends Primitive | All ? never : T & S;
type Narrowed<T, S> = [Matching<T, S>] extends [never]
  ? T & S
  : [S] extends [T] ? Matching<T, S> : Overlap<T, S>;
// Whether P, or T, is known: `false` if it holds the type parameter of a function around the call.
type Closed<P> = Yes<P extends unknown ? { is: P extends Guard<infer S> ? (0 extends 1 & S ? false : true) : true } : never>;
type Known<T, P> = Yes<P extends unknown ? { is: 0 extends 1 & T ? false : true } : never>;
// Whether T is `any`. Answer is what the caller hopes for: for a type parameter it is `false` either way.
type IsAny<T, P, Answer> = (<G>() => G extends (P extends (value: never) => unknown ? { is: 0 extends 1 & T ? true : false } : never) ? 1 : 2) extends
  (<G>() => G extends { is: Answer } ? 1 : 2) ? true : false;
type Both<T, S, P> = Known<T, P> extends true ? Narrowed<T, Named<S>> : IsAny<T, P, true> extends true ? S : T & S;
// A branch that no value reaches, as far as the types say, keeps T. The types can be wrong: a last branch after a
// guard for every member is there for the values that they do not know.
type Or<T, X, P> = Known<T, P> extends true ? ([X] extends [never] ? T : X) : X;
// What a guard for S leaves of T. {}, all that is left of an unknown value after isNil, stays: TypeScript says that
// it is an object, but it holds strings and numbers too.
type Left<T, S> = T extends S ? ([string | number] extends [T] ? T : never) : T;
// The value after a predicate that says yes, and after one that says no. In a function with a type parameter the
// rest of a guard of your own stays T. Received: for a branch such as (v) => pipe(v, ...) in an exported function
// with a type parameter, TypeScript cannot write the declaration file when v is a bare `T & {}` (TS5088).
type Passed<T, P> = P extends Guard<infer S>
  ? Closed<P> extends true
    ? Names<P> extends [infer N]
      ? Or<T, T & N, P>
      : Or<T, Both<T, S, P>, P>
    : T & S
  : T;
type Failed<T, P> = P extends Guard<infer S>
  ? Closed<P> extends true
    ? Names<P> extends [infer N]
      ? Or<T, [{}] extends [N] ? T & Exclude<null | undefined, N> : Received<(T & {}) | (T & Exclude<null | undefined, N>)>, P>
      : Known<T, P> extends true ? Or<T, Left<T, S>, P> : T
    : T
  : T;
// Not an inference site: a callback such as (v: Post) => ... does not decide T.
type Given<T, P> = [T][P extends any ? 0 : never];
// Without a value to go by, the annotation of the first predicate says what T is. A generic one, such as isNil, `any`
// and no parameter say nothing. T is `never` then, Said rejects the list, and the next signature takes it. A
// function is generic if it is not the same as one with its parameter written out.
type Annotated<P> = P extends (...values: infer A) => infer B
  ? A extends [] ? never : P extends Guard<infer S>
    ? [S] extends [A[0]] ? Alike<P, A[0], (value: A[0]) => value is S> : never
    : Alike<P, A[0], (...values: A) => B>
  : never;
type Alike<P, A, F> = Is<P, F> extends true ? (IsAny<A, P, true> extends true ? never : A) : never;
type Said<T, P> = Is<P extends unknown ? { is: T } : never, { is: never }> extends true ? never : unknown;
// Said stands at the callback: a generic guard is not read from `P & ...`.
type Branch<T, P, R> = readonly [predicate: P, handler: ((value: Given<Passed<T, P>, P>) => R) & Said<T, P>];
type Plain<T, U, R> = readonly [predicate: Predicate<U>, handler: (value: T) => R];
// What a later predicate has to be, for the callbacks. `length` is there for a generic guard such as isNil: TypeScript
// fills in its type parameter where a plain function type is asked for, and then it cannot be read any more.
type Check<T> = { (value: T): boolean; readonly length: number };
type Later<T, P, R, P1> = readonly [predicate: P & Check<Given<T, P1>>, handler: (value: Given<Passed<T, P>, P>) => R];

// The results of the branches after the sixteenth. Without such a branch More is its constraint. This is not
// `unknown`: a literal in a list with a declared result would become a string. For the same reason R17 is there, and
// a default type would take the type from the callbacks.
type Anything = {} | null | undefined;
type Results<More> = Is<More, readonly Anything[]> extends true ? never : More extends readonly unknown[] ? More[number] : never;
// The first branch, the first two, and so on up to all of L with Rest behind it.
type Beginnings<L extends readonly unknown[], Rest extends readonly unknown[] = []> =
  | readonly [...L, ...Rest]
  | (L extends readonly [...infer Shorter, unknown] ? (Shorter extends [] ? never : Beginnings<Shorter>) : never);

/**
 * cond - 다중 조건 분기 (switch 대체)
 *
 * T2 is what the first predicate leaves of T, T3 what the second one leaves of T2, and so on. From the seventeenth
 * branch on every branch gets T17.
 * One signature for all lengths and not one for each: TypeScript would give the callbacks of a longer list their
 * types in the shortest one. A list of lengths and not optional branches: these would let `undefined` in.
 */
function cond<
  P1 extends Predicate<T>, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, R1,
  More extends readonly Anything[],
  T = Annotated<P1>, T2 = Failed<T, P1>, T3 = Failed<T2, P2>, T4 = Failed<T3, P3>, T5 = Failed<T4, P4>,
  T6 = Failed<T5, P5>, T7 = Failed<T6, P6>, T8 = Failed<T7, P7>, T9 = Failed<T8, P8>, T10 = Failed<T9, P9>,
  T11 = Failed<T10, P10>, T12 = Failed<T11, P11>, T13 = Failed<T12, P12>, T14 = Failed<T13, P13>,
  T15 = Failed<T14, P14>, T16 = Failed<T15, P15>, R2 = never, R3 = never, R4 = never, R5 = never, R6 = never,
  R7 = never, R8 = never, R9 = never, R10 = never, R11 = never, R12 = never, R13 = never, R14 = never,
  R15 = never, R16 = never, T17 = Failed<T16, P16>, R17 = never
>(
  conditions: Beginnings<[
    Branch<T, P1, R1>, Later<T2, P2, R2, P1>, Later<T3, P3, R3, P1>, Later<T4, P4, R4, P1>,
    Later<T5, P5, R5, P1>, Later<T6, P6, R6, P1>, Later<T7, P7, R7, P1>, Later<T8, P8, R8, P1>,
    Later<T9, P9, R9, P1>, Later<T10, P10, R10, P1>, Later<T11, P11, R11, P1>, Later<T12, P12, R12, P1>,
    Later<T13, P13, R13, P1>, Later<T14, P14, R14, P1>, Later<T15, P15, R15, P1>, Later<T16, P16, R16, P1>
  ], {
    [K in keyof More]: readonly [predicate: Predicate<T17>, handler: (value: T17) => More[K] | R17];
  }>
): (value: T) =>
  R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 | R13 | R14 | R15 | R16 | R17 | Results<More> | undefined;
// A list in place where nothing says what T is: the result is a function with a type parameter, `<T>(value: T) => ...`,
// and the callbacks get T. Only the first predicate decides: one for `unknown` further down would make T `unknown`.
function cond<
  T, R1, R2 = never, R3 = never, R4 = never, R5 = never, R6 = never, R7 = never, R8 = never, R9 = never, R10 = never,
  R11 = never, R12 = never, R13 = never, R14 = never, R15 = never, R16 = never
>(
  conditions: Beginnings<[
    Plain<T, T, R1>, Plain<T, NoInfer<T>, R2>, Plain<T, NoInfer<T>, R3>, Plain<T, NoInfer<T>, R4>,
    Plain<T, NoInfer<T>, R5>, Plain<T, NoInfer<T>, R6>, Plain<T, NoInfer<T>, R7>, Plain<T, NoInfer<T>, R8>,
    Plain<T, NoInfer<T>, R9>, Plain<T, NoInfer<T>, R10>, Plain<T, NoInfer<T>, R11>, Plain<T, NoInfer<T>, R12>,
    Plain<T, NoInfer<T>, R13>, Plain<T, NoInfer<T>, R14>, Plain<T, NoInfer<T>, R15>, Plain<T, NoInfer<T>, R16>
  ]>
): (value: T) =>
  R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 | R13 | R14 | R15 | R16 | undefined;
// Conditions that are not written in place, and explicit type arguments.
function cond<T, R>(
  conditions: ReadonlyArray<readonly [(value: T) => boolean, (value: T) => R]>
): (value: T) => R | undefined;
function cond<T, R extends readonly unknown[]>(
  conditions: readonly [...{ [K in keyof R]: readonly [(value: T) => boolean, (value: T) => R[K]] }]
): (value: T) => R[number] | undefined;
function cond(conditions: ReadonlyArray<any>): (value: any) => any {
  return (value) => {
    for (const [predicate, handler] of conditions) {
      if (predicate(value)) {
        return handler(value);
      }
    }
    return undefined;
  };
}

export default cond;
