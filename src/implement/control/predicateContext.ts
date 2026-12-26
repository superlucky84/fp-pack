// A predicate on unknown can describe an input of type any, but must not erase a type
// parameter. Delay the comparison until the predicate is known, then test for exactly any.
export type PredicateContext<T, P> = (<G>() => G extends (P extends unknown ? { is: 0 extends 1 & T ? true : false } : never) ? 1 : 2) extends
  (<G>() => G extends { is: true } ? 1 : 2)
  ? P extends (value: infer A) => boolean ? A : T
  : T;
