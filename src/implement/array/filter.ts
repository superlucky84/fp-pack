import curry from '../composition/curry';
import type { ArrayKept } from '../composition/kept';

// Keep the existing guard signatures for single arrays and saved calls.
// Unions need the whole array as the inference site, then A[number].
type UnionOnly<A, All = A> = A extends unknown ? [All] extends [A] ? [never] : [] : never;

type Filter = {
  <A extends readonly unknown[], S extends A[number], _Explicit>(predicate: (value: A[number]) => value is S, ...only: UnionOnly<A>): (arr: A) => ArrayKept<A[number], S, 0>[];
  <A extends readonly unknown[], S extends A[number], _Explicit>(predicate: (value: A[number]) => value is S, arr: A, ...only: UnionOnly<A>): ArrayKept<A[number], S, 0>[];
  <T, S extends T, A extends readonly unknown[] = readonly T[], Call = 0>(...args: [predicate: (value: T) => value is S]): (arr: readonly T[] & A) => ArrayKept<A[number], S, Call>[];
  <T, S extends T, A extends readonly unknown[] = readonly T[], Call = 0>(...args: [predicate: (value: T) => value is S, arr: readonly T[] & A]): ArrayKept<A[number], S, Call>[];
  <A extends readonly unknown[], _Explicit>(predicate: (value: A[number]) => boolean, ...only: UnionOnly<A>): (arr: A) => A[number][];
  <A extends readonly unknown[], _Explicit>(predicate: (value: A[number]) => boolean, arr: A, ...only: UnionOnly<A>): A[number][];
  <T>(...args: [predicate: (value: T) => boolean]): (arr: readonly T[]) => T[];
  <T>(...args: [predicate: (value: T) => boolean, arr: readonly T[]]): T[];
};

/**
 * filter - 조건 필터링
 */
function filter<T>(predicate: (value: T) => boolean, arr: readonly T[]): T[] {
  return arr.filter(predicate);
}

const curriedFilter = curry(filter) as Filter;
export default curriedFilter;
