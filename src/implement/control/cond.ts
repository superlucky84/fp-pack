import type { GuardRest } from '../composition/kept';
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
// rest excludes whole primitive members and keeps structural types. Received: for a branch such as (v) => pipe(v, ...) in an exported function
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
      : Known<T, P> extends true ? Or<T, Left<T, S>, P> : [S] extends [Primitive] ? Exclude<T, S> : T
    : T
  : T;
// Not an inference site: a callback such as (v: Post) => ... does not decide T. Both answers are 0, so that the type is
// T, but TypeScript asks only when it knows P or P is open (see below).
type Given<T, P> = [T][[P] extends [never] ? 0 : 0];
// Without a value to go by, the annotation of the first predicate says what T is. A generic one, such as isNil, a guard on `any`,
// and no parameter say nothing. T is `never` then, Unsaid rejects the list, and the next signature takes it. A
// function is generic if it is not the same as one with its parameter written out.
type Annotated<P> = P extends (...values: infer A) => infer B
  ? A extends [] ? never : P extends Guard<infer S>
    ? [S] extends [A[0]] ? Alike<P, A[0], (value: A[0]) => value is S> : never
    : Alike<P, A[0], (...values: A) => B>
  : never;
// With a plain predicate on any the fallback would infer any for every handler.
type Alike<P, A, F> = Is<P, F> extends true
  ? IsAny<A, P, true> extends true ? P extends Guard<any> ? never : unknown : A
  : never;
type Unsaid<T, P> = Is<P extends unknown ? { is: T } : never, { is: never }>;
// Open predicates: for a callback or a predicate that a call makes, such as map((p) => p.title) or some((p) => ...),
// TypeScript asks what the list wants before it has read the predicates. An unknown P is `never` then. Such a
// predicate takes nothing from T, and each type here has an answer without P. Start is T for that moment: the
// default of T does not exist yet.
type Start<T, P> = Unsaid<T, P> extends true ? Annotated<P> : T;
type Taken<T, P> = [P] extends [never] ? T : Passed<T, P>;
type Rest<T, P> = [P] extends [never] ? T : Failed<T, P>;
type RestOf<T, Ps> = Ps extends readonly [infer P, ...infer More] ? RestOf<Rest<T, P>, More> : T;
type Branch<T, P, R, S = Start<T, P>> = readonly [
  predicate: [P] extends [never] ? Predicate<Given<T, P>> : P,
  handler: ((value: Given<Taken<S, P>, P>) => R) & (Unsaid<S, P> extends true ? never : unknown),
];
type Plain<T, U, R> = readonly [predicate: Predicate<U>, handler: (value: T) => R];
type Tail<T, R> = Plain<T, T, R>;
// What a later predicate has to be, for the callbacks. `length` is there for a generic guard such as isNil: TypeScript
// fills in its type parameter where a plain function type is asked for, and then it cannot be read any more.
type Check<T> = { (value: T): boolean; readonly length: number };
type Next<T, P1, P, R> = readonly [
  predicate: ([P] extends [never] ? unknown : P) & Check<Given<T, P1>>,
  handler: (value: Given<Taken<T, P>, P1>) => R,
];
// The branches behind the first. T is what the branches before leave. Next has a name of its own: written out here it
// costs TypeScript a third more.
type Later<T, P1, Ps, Rs> = Ps extends readonly [infer P, ...infer MoreP]
  ? Rs extends readonly [infer R, ...infer MoreR]
    ? [Next<T, P1, P, R>, ...Later<Rest<T, P>, P1, MoreP, MoreR>]
    : []
  : [];

// The results of the branches after the sixteenth. Without such a branch More is its constraint. This is not
// `unknown`: a literal in a list with a declared result would become a string. For the same reason R17 is there, and
// a default type would take the type from the callbacks.
type Anything = {} | null | undefined;
type Results<More> = Is<More, readonly Anything[]> extends true ? never : More extends readonly unknown[] ? More[number] : never;
// The first branch, the first two, and so on up to all of L with Rest behind it.
type Beginnings<L extends readonly unknown[], Rest extends readonly unknown[] = []> =
  | readonly [...L, ...Rest]
  | (L extends readonly [...infer Shorter, unknown] ? (Shorter extends [] ? never : Beginnings<Shorter>) : never);

// TypeScript defers calls returning a generic function while it types the list.
// Give inline complement(isNil) a non-null contextual type, then require the
// exact guard. Before P is known, keep contextual typing for calls like some(...).
type PresentBranch<T, P, R> = readonly [
  predicate: [P] extends [never] ? Predicate<Given<T, P>>
    : P & (Is<P, <V>(v: V) => v is V & {}> extends true ? unknown : never),
  handler: ((value: Given<NonNullable<T>, P>) => R) & (Unsaid<T, P> extends true ? never : unknown),
];

// The inline guard is known before TypeScript infers P. Later branches only
// receive nullish inputs, or keep T when the fallback is unreachable (GC-04).
type AfterPresent<T> = [T & (null | undefined)] extends [never] ? T : T & (null | undefined);
type AfterGuard<T, S> = [GuardRest<T, S>] extends [never] ? T : GuardRest<T, S>;

// Both first-branch signatures must cover the same lengths. A shorter leading
// signature widens literal returns even on lists it eventually rejects.
type Cases<T, P, First, Ps extends readonly unknown[], Rs, More extends readonly Anything[], Last, After = Rest<Start<T, P>, P>> =
  Beginnings<[First, ...Later<After, P, Ps, Rs>], {
    [K in keyof More]: Tail<RestOf<After, Ps>, More[K] | Last>;
  }>;

// A generic input may still contain a type parameter after removing null.
// Only an independently typed unary handler supplies evidence here. Zero-arg
// handlers and placeholders inferred while typing a saved list must fall through.
type NamedHandler<F extends (v: never) => unknown> = Parameters<F> extends [infer A]
  ? Is<A, never> extends true ? never : Is<A, {}> extends true ? never : unknown
  : never;

/**
 * cond - 다중 조건 분기 (switch 대체)
 *
 * Every branch gets what the predicates before it leave of T. From the seventeenth branch on all get what the sixteenth
 * leaves.
 * Use the same list of lengths for each first branch: TypeScript would give the callbacks of a longer list their
 * types in the shortest one. A list of lengths and not optional branches: these would let `undefined` in.
 */
function cond<
  P1 extends Predicate<T>, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, R1,
  More extends readonly Anything[],
  T = Annotated<P1>, R2 = never, R3 = never, R4 = never, R5 = never, R6 = never, R7 = never, R8 = never, R9 = never,
  R10 = never, R11 = never, R12 = never, R13 = never, R14 = never, R15 = never, R16 = never, R17 = never
>(
  conditions: Cases<
    T, P1, PresentBranch<T, P1, R1>,
    [P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16],
    [R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16], More, R17, AfterPresent<T>
  >
): (value: T) =>
  R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 | R13 | R14 | R15 | R16 | R17 | Results<More> | undefined;
function cond<
  P1 extends Predicate<T>, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, R1,
  More extends readonly Anything[],
  T = Annotated<P1>, R2 = never, R3 = never, R4 = never, R5 = never, R6 = never, R7 = never, R8 = never, R9 = never,
  R10 = never, R11 = never, R12 = never, R13 = never, R14 = never, R15 = never, R16 = never, R17 = never
>(
  conditions: Cases<
    T, P1, Branch<T, P1, R1>,
    [P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16],
    [R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16], More, R17
  >
): (value: T) =>
  R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 | R13 | R14 | R15 | R16 | R17 | Results<More> | undefined;
// A named handler can supply the narrowed type once the pipeline has fixed T.
// Check the predicate and the remaining branch against that same input.
function cond<T, S extends T, R, U>(
  conditions: readonly [
    readonly [(v: NoInfer<T>) => v is S, (v: S) => R],
    readonly [(v: NoInfer<T>) => boolean, (v: AfterGuard<NoInfer<T>, S>) => U],
  ], ...none: unknown extends T ? [never] : []
): (value: T) => R | U | undefined;
function cond<T, F extends (v: never) => unknown, R, U>(
  conditions: readonly [
    readonly [(v: NoInfer<T>) => v is NonNullable<T>, F & ((v: NonNullable<NoInfer<T>>) => R) & NamedHandler<F>],
    readonly [(v: NoInfer<T>) => boolean, (v: NoInfer<T>) => U],
  ]
): (value: T) => R | U | undefined;
function cond<T, P extends Predicate<T>, F extends (v: never) => unknown, R, U>(
  conditions: readonly [
    readonly [P & ((v: T) => v is T & null) & (P extends Guard<never> ? never : unknown), (v: NoInfer<T>) => R],
    readonly [(v: NoInfer<T>) => boolean, F & ((v: NoInfer<T> & ({} | undefined)) => U) & NamedHandler<F>],
  ]
): (value: T) => R | U | undefined;
// A list in place where nothing says what T is: the result is a function with a type parameter, `<T>(value: T) => ...`,
// and the callbacks get T. Only the first predicate decides: one for `unknown` further down would make T `unknown`.
// _Third is there for two explicit type arguments, <T, R>, which mean the signatures below.
function cond<
  T, R1, _Third, R2 = never, R3 = never, R4 = never, R5 = never, R6 = never, R7 = never, R8 = never, R9 = never,
  R10 = never, R11 = never, R12 = never, R13 = never, R14 = never, R15 = never, R16 = never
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
