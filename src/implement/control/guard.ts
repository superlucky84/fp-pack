import curry from '../composition/curry';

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
// The value after a predicate that says yes.
type Passed<T, P> = Closed<P> extends true
  ? Names<P> extends [infer N] ? T & N : P extends Guard<infer S> ? Both<T, S, P> : T
  : P extends Guard<infer S> ? T & S : T;
// The default as a member of T: `{ id: 'x' }` for a `{ id: string; done?: boolean }` may be asked for `done`.
// A list is that list of T, for the reason below.
type Fitting<T, D> = D extends unknown ? Filled<D, T extends unknown ? (D extends T ? T : never) : never> : never;
type Filled<D, M> = [M] extends [never] ? D
  : M extends D ? M
  : D extends readonly unknown[] ? (M extends readonly unknown[] ? M : D)
  : keyof M extends keyof D ? D : D & Pick<M, Exclude<keyof M, keyof D>>;
// The value or the default. The one that fits the other adds nothing: TypeScript would keep both, and helpers such as
// map cannot read `Shape[] | Circle[]`. Without a type guard, or with a default of type `any`, T is all there is to say.
type Valid<T, P, D> = IsAny<D, P, true> extends true ? T : P extends Guard<any>
  ? IsAny<T, P, false> extends true ? Either<Passed<T, P>, D, Fitting<T, D>> : Passed<T, P> | D
  : T;
type Either<V, D, F> = [D] extends [V] ? V : Exclude<V, F> | F;
// Not an inference site: `const orAnon: (name: string | null) => string = guard(...)` must not take T from the result.
// Both answers are 0, so that the type is T, but TypeScript asks only when it knows P.
type Given<T, P> = [T][[P] extends [never] ? 0 : 0];
// In compose(trim, guard(complement(isNil), 'x')) only trim says something of the value: guard has to give a string. W is
// that type, `unknown` elsewhere. The answer is V, but TypeScript looks for W in both before it knows P.
type Wanted<V, P, W> = [P] extends [never] ? W : V;
// For a predicate that a call makes, such as some((p) => ...), TypeScript asks what guard wants before it knows P, and P
// is `never` then. The function inside gets the type of the value. T is `never` too where its default has to say it.
type Asked<T, P, W> = [P] extends [never] ? Predicate<Given<[T] extends [never] ? W : T, P>> : P;
// T is unknown when neither the place of the call nor the predicate names it, as in a saved
// guard(complement(isNil), 'anon'). The type of the value comes with the value then.
type Unnamed<T, P> = Yes<P extends unknown ? { is: unknown extends T ? (0 extends 1 & T ? false : true) : false } : never>;
type Later<P, D> = Names<P> extends [infer N]
  ? <V>(value: V) => (V & N) | D
  : P extends Guard<infer S> ? <V>(value: V) => (V & Named<S>) | D : <V>(value: V) => V | D;
type Saved<T, P, D, W> = Unnamed<T, P> extends true ? Later<P, D> : (value: T) => Wanted<Valid<Given<T, P>, P, D>, P, W>;
// Without a value to go by, the annotation of the predicate says what T is, and then W. `any`, as in Array.isArray,
// and `unknown` say nothing.
type Annotated<P, W> = P extends (value: infer A) => unknown
  ? Yes<P extends unknown ? { is: unknown extends A ? true : false } : never> extends true ? W : A
  : W;

// The last three signatures are those of earlier versions. They serve two explicit type arguments, <T, U>, for which
// W without a default is there, and calls that the first three reject: guard((n: number) => n > 0, 0, 5), where T is not 5.
type GuardFn = {
  <P extends Predicate<T>, _Second, W, T = Annotated<P, W>>(...args: [predicate: Asked<T, P, W>]): <U extends T>(defaultValue: U) => Saved<T, P, U, W>;
  <P extends Predicate<T>, U extends T, W, T = Annotated<P, W>>(...args: [predicate: Asked<T, P, W>, defaultValue: U]): Saved<T, P, U, W>;
  <P extends Predicate<T>, U extends T, T>(...args: [predicate: Asked<T, P, T>, defaultValue: U, value: T]): Valid<T, P, U>;
  <T, U extends T>(...args: [predicate: (value: T) => boolean]): (defaultValue: U) => (value: T) => T;
  // A generic default may be unresolved while the caller supplies the value. Preserve both in Later.
  <P extends Predicate<unknown>, D, _Third>(predicate: P, defaultValue: D & (Known<D, P> extends true ? never : unknown)): Later<P, D>;
  <T, U extends T>(...args: [predicate: (value: T) => boolean, defaultValue: U]): (value: T) => T;
  <T, U extends T>(...args: [predicate: (value: T) => boolean, defaultValue: U, value: T]): T;
};

/**
 * guard - 조건 불만족 시 early return
 */
function guard<T, U extends T>(
  predicate: (value: T) => boolean,
  defaultValue: U,
  value: T
): T {
  return predicate(value) ? value : defaultValue;
}

const curriedGuard = curry(guard) as GuardFn;
export default curriedGuard;
