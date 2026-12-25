import curry from '../composition/curry';
import type { GuardRest, Kept } from '../composition/kept';

type Partition = {
  <T, S extends T>(predicate: (value: T) => value is S): (arr: readonly T[]) => [S[], GuardRest<T, S>[]];
  <T, S extends T, A extends readonly unknown[] = readonly T[], Call = 0>(predicate: (value: T) => value is S, arr: readonly T[] & A): [Kept<A[number], S, Call>[], Kept<A[number], GuardRest<T, S>, Call>[]];
  <T>(...args: [predicate: (value: T) => boolean]): (arr: readonly T[]) => [T[], T[]];
  <T>(...args: [predicate: (value: T) => boolean, arr: readonly T[]]): [T[], T[]];
};

/**
 * partition - 조건에 따라 분리
 */
function partition<T>(predicate: (value: T) => boolean, arr: readonly T[]): [T[], T[]] {
  const truthy: T[] = [];
  const falsy: T[] = [];

  for (const item of arr) {
    if (predicate(item)) {
      truthy.push(item);
    } else {
      falsy.push(item);
    }
  }

  return [truthy, falsy];
}

const curriedPartition = curry(partition) as Partition;
export default curriedPartition;
