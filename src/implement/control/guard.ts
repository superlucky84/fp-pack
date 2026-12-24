import curry from '../composition/curry';

// T is known when the place of the call names it, as a pipe does. The default must fit T then.
type Saved<T, D> = unknown extends T ? <V>(value: V) => V | D : (value: T) => T;

type Guard = {
  // For a predicate whose parameter names no type, such as complement(isNil), one argument at a time.
  (
    ...args: [predicate: (value: unknown) => boolean]
  ): <D>(defaultValue: D) => <T>(value: T) => T | D;
  <T, U extends T>(
    ...args: [predicate: (value: T) => boolean]
  ): (defaultValue: U) => (value: T) => T;
  <T, U extends T>(
    ...args: [predicate: (value: T) => boolean, defaultValue: U]
  ): (value: T) => T;
  <T, U extends T>(
    ...args: [predicate: (value: T) => boolean, defaultValue: U, value: T]
  ): T;
  // For a predicate whose parameter names no type, such as complement(isNil), saved without a value.
  <D, T = unknown>(
    ...args: [predicate: (value: unknown) => boolean, defaultValue: unknown extends T ? D : never]
  ): Saved<T, D>;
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

const curriedGuard = curry(guard) as Guard;
export default curriedGuard;
