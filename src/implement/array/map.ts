import curry from '../composition/curry';

// A[number] also works for a union of arrays. Leave explicit <T, R>
// and callbacks with a narrower annotation to the original signatures.
type RequireArrayContext<A> = (<X>() => X extends A ? 1 : 2) extends (<X>() => X extends readonly unknown[] ? 1 : 2) ? [never] : [];
type Map = {
  <A extends readonly unknown[], R, _Explicit>(fn: (value: A[number]) => R, ...only: RequireArrayContext<A>): (arr: A) => R[];
  <A extends readonly unknown[], R, _Explicit>(fn: (value: A[number]) => R, arr: A): R[];
  <T, R>(...args: [fn: (value: T) => R]): (arr: readonly T[]) => R[];
  <T, R>(...args: [fn: (value: T) => R, arr: readonly T[]]): R[];
};

/**
 * map - 요소 변환
 */
function map<T, R>(fn: (value: T) => R, arr: readonly T[]): R[] {
  return arr.map(fn);
}

const curriedMap = curry(map) as Map;
export default curriedMap;
