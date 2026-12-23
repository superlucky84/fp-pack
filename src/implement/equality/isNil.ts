// The part of T that is null or undefined. For `any` it is not `any`: a type guard for `any`
// would leave `never` for the other values.
type Nil<T> = 0 extends 1 & T ? null | undefined : T & (null | undefined);

/** isNil - null or undefined 체크 */
function isNil<T>(value: T | Nil<T>): value is Nil<T> {
  return value === null || value === undefined;
}
export default isNil;
