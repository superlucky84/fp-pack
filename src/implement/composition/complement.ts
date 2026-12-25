import type { GuardRest } from './kept';

type Nil = null | undefined;
type IsAny<T> = 0 extends 1 & T ? true : false;
// Whether P is a guard that takes every value and names exactly null and undefined, as isNil does. Asked with
// fixed types, so that P stays generic. A guard for only one of the two, for neither or for `any` says yes to
// `value is null` or to `value is undefined`.
type IsNilGuard<P> = P extends (value: unknown) => boolean
  ? P extends (value: 'a' | Nil) => value is null
    ? false
    : P extends (value: 'a' | Nil) => value is undefined
      ? false
      : P extends (value: 'a' | Nil) => value is Nil ? true : false
  : false;
// Written here, because TypeScript loses the V of a generic type guard inside of a conditional type.
type NotNil = <V>(value: V) => value is V & {};
// S has an opposite if it takes whole members out of the union T and leaves others. The rest of a `User` that is
// not an `Admin` has no type: `value is User` would leave `never` for the admins.
type HasRest<T, S> = true extends IsAny<T>
  ? false
  : [S] extends [never]
    ? false
    : [S] extends [GuardRest<T, S>] ? false
    : [S] extends [Extract<T, S>] ? ([Exclude<T, S>] extends [never] ? false : true) : false;
type Opposite<P, Plain> = true extends IsAny<P>
  ? Plain
  : true extends IsNilGuard<P>
    ? NotNil
    : P extends ((value: infer T, ...rest: infer A) => boolean) & ((value: any, ...rest: any[]) => value is infer S)
      ? HasRest<T, S> extends true
        ? P extends () => unknown
          ? (value?: T, ...rest: A) => value is Exclude<T, S>
          : (value: T, ...rest: A) => value is Exclude<T, S>
        : Plain
      : Plain;
// `never` rejects a predicate without an opposite. P is `never` or `unknown` as long as TypeScript has not read
// the predicate, and Function rejects an argument that is `unknown` itself.
type Keeps<P> = [P] extends [never]
  ? unknown
  : unknown extends P ? Function : [Opposite<P, never>] extends [never] ? never : unknown;

/**
 * complement - 조건 함수 반전
 *
 * The first signature keeps a type guard. The parameter of a callback comes from the first signature, so it
 * says as much about T as the next one. `P | ...` and not `P & ...`: P is `never` at first inside of
 * `complement(some((v) => ...))`, and nothing would be left for `v`.
 */
function complement<P, T extends any[]>(
  predicate: (P | ((...args: T) => boolean)) & Keeps<P>
): Opposite<P, (...args: T) => boolean>;
function complement<T extends any[]>(predicate: (...args: T) => boolean): (...args: T) => boolean;
function complement<T extends any[]>(predicate: (...args: T) => boolean, ...args: T): boolean;
function complement<T extends any[]>(predicate: (...args: T) => boolean, ...args: T) {
  if (args.length === 0) {
    return (...nextArgs: T) => !predicate(...nextArgs);
  }
  return !predicate(...args);
}

export default complement;
