import type SideEffect from './sideEffect';

// Compile-time only. The parts of a saved pipeline's type, such as
//   const save = pipeSideEffect(validate, store);
//   // <S extends AnySideEffect = never>(input: Order | PassedOn<S>)
//   //   => Receipt | SideEffect<'INVALID' | EffectOf<S>>
//
// A saved pipeline takes a value, or a SideEffect S that it returns unchanged. This is one
// signature with a type parameter and not two overloads: TypeScript reads only the last
// overload of a function that is used as a step, in `.then(save)` or in ReturnType, and
// puts `unknown` in place of its type parameter. With one signature it infers S from what
// the step receives.

declare const noInput: unique symbol;
interface NoInput { readonly [noInput]: true }

/**
 * Any SideEffect, or the mark NoInput. TypeScript puts this whole constraint in place of S
 * when it reads the pipeline without an input, as ReturnType and Parameters do. The mark
 * tells that case, where the pipeline takes a plain value, from a real `SideEffect<unknown>`.
 */
export type AnySideEffect = SideEffect<unknown> | NoInput;

/** The SideEffect S that a saved pipeline accepts in place of its input. */
export type PassedOn<S> = { is: NoInput } extends { is: S } ? (0 extends 1 & S ? S : never) : S;

type EffectsIn<S> = S extends SideEffect<infer E> ? E : never;

/** The effect of the SideEffect in S. `any` is data, as everywhere in a pipe. */
export type EffectOf<S> = { is: NoInput } extends { is: S } ? never : EffectsIn<S>;

export type MaybeSideEffect<T, E> = [E] extends [never] ? T : T | SideEffect<E>;

/** The input type of the first step F. */
export type FirstInput<F> = F extends (value: infer A, ...rest: any[]) => any ? A : never;

// The checks below must also resolve when the input is a type parameter, or a pipeline saved
// inside a generic function could not be called there. That is why they do not use the usual
// forms, `unknown extends A` and Exclude, and why they read the input from F: a check on the
// input itself would be resolved here, once for every input.
type InputOf<F> = F extends (value: infer A, ...rest: any[]) => any ? { is: A } : never;
type SameKeys<A> = { [K in keyof A]: A[K] };
// Read from F in one step. SameKeys<FirstInput<F>> stays unresolved for a generic function that
// another one returned, such as when(isNil, ...).
type InputKeysOf<F> = F extends (value: infer A, ...rest: any[]) => any ? { is: SameKeys<A> } : never;
// A method is compared in both directions, so that this matches every step, and splits its
// input into the value and the SideEffect.
type StepTaking<A> = { step(value: A, ...rest: any[]): any }['step'];
type ValueIn<F> = F extends StepTaking<infer A | SideEffect<infer _E>> ? A : never;
type EffectIn<F> = F extends StepTaking<infer _A | SideEffect<infer E>> ? E : never;

/** Whether the first step takes `unknown`, the only type that is not assignable to its SameKeys. */
export type TakesUnknown<F> = InputOf<F> extends InputKeysOf<F> ? false : true;

/** The value that a saved pipeline takes. No step receives a SideEffect, also when the first step is declared to. */
export type SavedInput<F> = InputOf<F> extends { is: ValueIn<F> } ? FirstInput<F> : ValueIn<F>;

/** The first step of `from(value)`, whose input is optional and not used. */
export type FromStep = (value: unknown) => unknown;

// A pipeline that takes `unknown` cannot name S in its input, because `unknown | S` is
// `unknown`. It infers the whole input In, and takes the effect out of it:
//   <In, Called = true>(input: In) => Receipt | SideEffect<'INVALID' | EffectOfInput<In, Called>>
// TypeScript uses the default of Called only for a call, so the checks wait until In is known.
// NoInput stands in for the value, so that a lone SideEffect is split too.
type StepOf<In, Called> = Called extends true ? (value: In | NoInput) => any : never;
// EffectIn holds one of several effects that are unrelated types. EffectsIn reads all of them.
type AllEffects<F> = InputOf<F> extends { is: ValueIn<F> | SideEffect<EffectIn<F>> } ? EffectIn<F> : EffectsIn<FirstInput<F>>;

/** The effect of the SideEffect in an input of any type. */
export type EffectOfInput<In, Called> = InputOf<StepOf<In, Called>> extends { is: ValueIn<StepOf<In, Called>> }
  ? never
  : AllEffects<StepOf<In, Called>>;
