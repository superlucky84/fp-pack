// The part of T that is null or undefined. For `any` it is not `any`: a type guard for `any`
// would leave `never` for the other values. Extract keeps it a part of T for TypeScript as well, so that
// a function with a type parameter can return the result as a T. NoInfer: in such a function TypeScript would
// match a part of the value with Nil<T>, and T would miss it.
type Nil<T> = 0 extends 1 & T ? Extract<null | undefined, T> : T & (null | undefined);

/** isNil - null or undefined 체크 */
function isNil<T>(value: T | NoInfer<Nil<T>>): value is Nil<T> {
  return value === null || value === undefined;
}
export default isNil;
