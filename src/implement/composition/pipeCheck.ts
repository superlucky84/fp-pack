import type SideEffect from './sideEffect';

// Compile-time only. Step checking and diagnostics shared by pipe, pipeAsync,
// pipeSideEffect, pipeAsyncSideEffect and pipeWithDeps.

export type PipeName = 'pipe' | 'pipeAsync' | 'pipeSideEffect' | 'pipeAsyncSideEffect';

type AnyFn = (...args: any[]) => any;
type Effect = SideEffect<any>;

// A value that can be null or undefined is not a function. That is the first question, because it has an
// answer at once for `T | null` with a type parameter T, and the written types stay short.
type Nils = null extends 'none' ? {} : { n: null; u: undefined };
/** `any` input is data, not a function-first step. */
export type IsFn<I> = Nils extends { n: I } | { u: I } ? false : 0 extends 1 & I ? false : [I] extends [AnyFn] ? true : false;

/**
 * Shown as the parameter type of the step that breaks a pipeline when the reason needs
 * more than the compiler's own message: `PipeError<reason, received, expected>`.
 */
export type PipeError<Reason extends string, Received, Expected> = {
  readonly __pipe_error: Reason;
  readonly received: Received;
  readonly expected: Expected;
};

// A contextual `never` keeps untyped lambdas beyond the generated signatures from
// becoming `any`. Extra parameters are accepted here and reported by StepError.
export type Step = (value: never, ...rest: never[]) => unknown;

type StepInput<F> = F extends (value: infer A, ...rest: any[]) => any ? A : never;
type StepReturn<F> = F extends (...args: any[]) => infer R ? R : never;
// Read a first step at its own parameter types. Reading a generic step's return type
// directly can collapse to never (stream partials such as filter(fn) whose result
// element depends on the input), which loses every later step's types.
// With P, the result is what the pipe passes on. NextValue is applied to the inferred R and
// not around FirstReturn, so that a type parameter T reduces to `any` here; see Head.
export type FirstReturn<F, P extends PipeName = 'pipe'> = F extends (value: infer A, ...rest: infer Rest) => any
  ? F extends (value: A, ...rest: Rest) => infer R
    ? NextValue<P, R>
    : NextValue<P, StepReturn<F>>
  : NextValue<P, StepReturn<F>>;

/** What the next step receives from a step that returns R. */
export type NextValue<P extends PipeName, R> = P extends 'pipe'
  ? R
  : P extends 'pipeAsync'
    ? Awaited<R>
    : P extends 'pipeSideEffect'
      ? Exclude<R, Effect>
      : Exclude<Awaited<R>, Effect>;

type Has<T, U> = [Extract<T, U>] extends [never] ? false : true;
type StepNumber<Before extends unknown[]> = [...Before, unknown]['length'] & number;

// Reasons with a direct fix. never: the compiler's own message already says it all.
// Step 1 receives the input itself, which no pipe awaits, so another pipe does not fix a
// Promise there.
type Fixable<P extends PipeName, S, Received, N extends number, Unary> = S extends Unary
  ? 0 extends 1 & Received
    ? never
    : [Exclude<Awaited<Received>, Effect>] extends [StepInput<S>]
      ? [Has<Received, PromiseLike<any>>, Has<Awaited<Received>, Effect>] extends [infer IsPromise, infer HasEffect]
        ? IsPromise extends true
          ? N extends 1
            ? `Step 1 receives a Promise. Await the input before the pipe${HasEffect extends true
                ? P extends 'pipe' | 'pipeAsync'
                  ? ' and use pipeAsyncSideEffect'
                  : ''
                : ''}`
            : `Step ${N} receives a ${HasEffect extends true ? 'SideEffect' : 'Promise'}. Use pipeAsyncSideEffect`
          : HasEffect extends true
            ? `Step ${N} receives a SideEffect. Use ${P extends 'pipeAsync' ? 'pipeAsyncSideEffect' : 'pipeSideEffect'}`
            : never
        : never
      : never
  : Unary extends (value: never) => unknown
    ? `Step ${N} needs more than one argument. Wrap it: (value) => step(value, ...)`
    : `Step ${N} needs more than two arguments. Wrap it: (value, deps) => step(value, deps, ...)`;

type StepError<P extends PipeName, S, Received, N extends number, Unary, Long> =
  [Fixable<P, S, Received, N, Unary>] extends [never]
    ? Long extends true
      ? PipeError<`Step ${N} does not accept the value it receives`, Received, StepInput<S>>
      : never
    : PipeError<Fixable<P, S, Received, N, Unary>, Received, StepInput<S>>;

// true when every step accepts what it receives. Otherwise the parameter list to report:
// the failing step replaced by its PipeError, or, when the generated signature already
// reports the mismatch well, a list longer than the call. The extra parameter takes this
// signature out of the compiler's report without accepting the call.
type Check<
  P extends PipeName,
  Received,
  Steps extends unknown[],
  Before extends unknown[],
  Unary,
  Long,
  Checked extends unknown[],
> = Steps extends [infer S, ...infer Rest]
  ? (0 extends 1 & Received ? Long : true) extends false
    ? [...Checked, S, ...Rest, unknown] // `any` flows on: the generated signature infers more
    : (S extends Unary ? ([Received] extends [StepInput<S>] ? true : false) : false) extends true
      ? Check<P, NextValue<P, StepReturn<S>>, Rest, [...Before, unknown], Unary, Long, [...Checked, S]>
      : StepError<P, S, Received, StepNumber<Before>, Unary, Long> extends infer E
        ? [E] extends [never]
          ? [...Checked, S, ...Rest, unknown]
          : [...Checked, E, ...Rest]
        : never
  : true;

/**
 * The value the first step receives (data-first) or the second step (function-first).
 *
 * Inside `<T extends string>(x: T) => pipe(x, step)` this stays unresolved, and TypeScript
 * checks `step` against its constraint. Distributing over I makes that the constraint of T,
 * so valid steps compile and others do not. `All` keeps a union with only some functions data.
 * A value that can be null or undefined is data, also when the rest of it is a function.
 */
export type Head<P extends PipeName, I> = Nils extends { n: I } | { u: I } ? DataOf<P, I> : 0 extends 1 & I ? I : HeadOf<P, I, I>;
type DataOf<P extends PipeName, I> = P extends 'pipeSideEffect' | 'pipeAsyncSideEffect' ? Exclude<I, Effect> : I;
type HeadOf<P extends PipeName, I, All> = I extends AnyFn
  ? [All] extends [AnyFn]
    ? FirstReturn<I, P>
    : I
  : DataOf<P, I>;

/**
 * Default of the first argument's type parameter: it has no candidate yet.
 *
 * TypeScript first infers a call without the arguments that are generic calls returning
 * functions (`from(1)`, `map(fn)`) and rejects the signature if the other arguments do not
 * fit. `First` lets the first step accept anything in that pass, so a skipped first argument
 * is not blamed for a later mismatch. Afterwards the first argument always has a candidate.
 */
interface NotInferredMark {
  readonly __pipe_not_inferred: true;
}
// Keep null outside the default so a generic T | null is immediately known to be an input.
export type NotInferred = {} | undefined | NotInferredMark;
type IsNotInferred<T> = Nils extends { n: T } ? false : 0 extends 1 & T ? false : [Extract<T, NotInferredMark>] extends [never] ? false : true;

/**
 * The input of the first step. The indexed access is not an inference site, so the step's
 * own parameter annotation never decides the type of the first argument. `never` accepts any
 * step in the first pass. `any` would do so too, but for a type parameter the access is not
 * resolved and stands for both entries, which turned the input into `any`.
 */
export type First<P extends PipeName, I> = [Head<P, I>, never][IsNotInferred<I> extends true ? 1 : 0];

/**
 * The input of a later step. As a conditional type it only infers R when the step before
 * has no candidate, so a mismatch is reported on the step that does not accept its input
 * and not on the one before it. R is asked for as a whole, `[R]`: in a function with a type
 * parameter the type of the step stays one name, which TypeScript can compare and write.
 */
export type Received<R, P extends PipeName = 'pipe'> = [R] extends [any] ? NextValue<P, R> : never;
// Distribute over R | Promise<R> so an async caller can return the result of a synchronous pipe.
export type SyncReceived<R> = R extends unknown ? R : never;

/**
 * What a step of an async pipe returns: R, or a Promise of it when the type argument R is written at the
 * call. TypeScript infers nothing through the index, so an inferred R holds the Promise as well, and a
 * step may return a value or a Promise of another type. The key is a name that no object of a step has,
 * and NoInfer closes the condition: a step can return `list[index]` of a generic index.
 */
export type AsyncReturn<R> = R | { 'Promise<R>': Promise<R> }[[NoInfer<R>] extends [any] ? 'Promise<R>' : never];

// Longer than the generated signatures: 32 steps after the first argument.
type Tuple34<T> = [
  T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T, T,
];
type IsLong<Args extends unknown[]> = Args extends [...Tuple34<unknown>, ...unknown[]] ? true : false;

type UnaryStep = (value: never) => unknown;

type StepsBefore<I> = IsFn<I> extends true ? [unknown] : [];

/**
 * Parameter list of the fallback signature. It accepts calls beyond the generated
 * signatures and steps they cannot infer, such as `flag ? toText : toNumber`, and adds a
 * reason to their report.
 *
 * - While a call still has untyped lambdas, `Args` is not inferred and its length is open.
 *   A short call must already fail then, or its lambdas would be typed by this signature.
 * - `Args` must stay the only inference site: the other lists go through `infer Rejected`,
 *   because inferring `Args` from a longer list such as `[...Args, unknown]` would drop the
 *   last step and accept the call.
 */
export type CheckedArgs<P extends PipeName, Args extends unknown[], Unary = UnaryStep> = (
  number extends Args['length']
    ? [...Tuple34<any>, ...any[]]
    : Args extends [infer I, ...infer Steps]
      ? Check<P, Head<P, I>, Steps, StepsBefore<I>, Unary, IsLong<Args>, [I]>
      : true
) extends infer Rejected extends unknown[]
  ? Rejected
  : Args;

/**
 * Parameter list for explicit type arguments: `pipe<Input, Steps>(input, ...steps)`.
 * `Steps` cannot be inferred here (its length stays `number`), so every other call fails
 * on the parameter count, which keeps this signature out of the compiler's report.
 */
export type CheckedSteps<P extends PipeName, I, Steps extends unknown[], Unary = UnaryStep> =
  number extends Steps['length']
    ? Tuple34<never>
    : Check<P, Head<P, I>, Steps, StepsBefore<I>, Unary, true, []> extends true
      ? NotInferable<Steps>
      : [...NotInferable<Steps>, unknown];
type NotInferable<T extends unknown[]> = T extends infer U extends unknown[] ? U : never;

export type StepReturns<P extends PipeName, Args extends unknown[]> = Args extends [unknown, ...infer Steps]
  ? { [K in keyof Steps]: P extends 'pipeAsync' | 'pipeAsyncSideEffect' ? Awaited<StepReturn<Steps[K]>> : StepReturn<Steps[K]> }
  : [];
