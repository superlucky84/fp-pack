import curry from '../composition/curry';
import type { ArrayKept } from '../composition/kept';

type Filter = {
  <T, S extends T, A extends readonly unknown[] = readonly T[], Call = 0>(...args: [predicate: (value: T) => value is S]): (arr: readonly T[] & A) => ArrayKept<A[number], S, Call>[];
  <T, S extends T, A extends readonly unknown[] = readonly T[], Call = 0>(...args: [predicate: (value: T) => value is S, arr: readonly T[] & A]): ArrayKept<A[number], S, Call>[];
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
