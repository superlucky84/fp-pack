type Primitive = string | number | bigint | boolean | symbol | null | undefined;
// What a value can be that is one of T and one of S, member by member. `T & S` only for an S that no member of T
// holds: of a `Post | Page` and a guard for `Page | null` it leaves `Page`, and not `Page | (Post & Page)`.
type Overlap<T, S, All = T> = T extends S
  ? T
  : S extends T ? S : T extends Primitive ? never : S extends Primitive | All ? never : T & S;
type IsMore<T, S> = [S] extends [T] ? false : [Overlap<T, S>] extends [never] ? false : true;

/**
 * What a type guard for S leaves of a T. Public, because it stands in signatures.
 *
 * S is the answer if it is a part of T. A guard can also name more than the value can be: with the parameter
 * `string | number | null` it can name a null that is not there for a `string | number`, or `string` for a
 * 'draft' | 'live'. In a function with a type parameter the answer is S, at once: a type that waits for T could not
 * be used there. Call is a type parameter of the signature and is there to wait: without it the answer would be
 * given before a call says what T and S are.
 */
export type Kept<T, S, Call> = (<G>() => G extends (Call extends unknown ? { is: IsMore<T, S> } : never) ? 1 : 2) extends
  (<G>() => G extends { is: true } ? 1 : 2) ? Overlap<T, S> : S;

// TypeScript considers {} assignable to object, but it can still hold primitives.
// Only remove the whole member when the guard covers those values too.
// NoInfer keeps this extra branch from inferring the input from the expected result of when.
// Without strictNullChecks, {} | null collapses to {}. Keep Exclude for generic isNil calls there.
export type GuardRest<T, S> = null extends 'none' ? Exclude<T, S> : T extends S
  ? [string | number] extends [T] ? [string | number] extends [S] ? never : NoInfer<T> : never
  : T;

// Array.isArray names any[]. Keep known arrays (including tuples) and never
// introduce any into an unknown element. A tuple guard still names its own slots.
type AnyArray<S> = S extends (infer E)[] ? 0 extends 1 & E ? any[] extends S ? true : false : false : false;
type Arrays<T> = 0 extends 1 & T ? unknown[] : T extends readonly unknown[] ? T
  : unknown[] extends T ? unknown[] : T extends Primitive ? never : T & unknown[];

// As in Kept, wait for the call, then decide even inside a generic function.
// Unlike Kept, disjoint guards leave never. T & S retains a caller's subtype
// when the relationship is still open, but any & S would lose S.
export type ArrayKept<T, S, Call> = (<G>() => G extends (Call extends unknown ? { array: AnyArray<S> } : never) ? 1 : 2) extends
  (<G>() => G extends { array: true } ? 1 : 2) ? Arrays<T>
  : (<G>() => G extends (Call extends unknown ? { wider: [S] extends [T] ? false : true } : never) ? 1 : 2) extends
    (<G>() => G extends { wider: true } ? 1 : 2) ? Overlap<T, S>
    : (<G>() => G extends (Call extends unknown ? { any: 0 extends 1 & T ? true : false } : never) ? 1 : 2) extends
      (<G>() => G extends { any: true } ? 1 : 2) ? S : T & S;
