import type pipe from './pipe';
import type pipeAsync from '../async/pipeAsync';
import type pipeSideEffect from './pipeSideEffect';
import type pipeAsyncSideEffect from '../async/pipeAsyncSideEffect';
import type SideEffect from './sideEffect';
import type { AnySideEffect, EffectOf, EffectOfInput, FirstInput, FromStep, MaybeSideEffect, PassedOn, SavedInput, TakesUnknown } from './savedPipeline';
import type { CheckedArgs, First, FirstReturn, IsFn, NextValue, NotInferred, Received, Step } from './pipeCheck';

type AnyFn = (...args: any[]) => any;
type DepsStep = (value: never, deps: never) => unknown;
type PipeMode = 'sync' | 'async' | 'sideEffect' | 'asyncSideEffect';
type PipeOf<M extends PipeMode> = { sync: 'pipe'; async: 'pipeAsync'; sideEffect: 'pipeSideEffect'; asyncSideEffect: 'pipeAsyncSideEffect' }[M];
type StepOutput<F> = F extends (...args: any[]) => infer R ? R : never;
type Initial<I> = IsFn<I> extends true ? FirstReturn<I> : I;
type NonSideEffect<T> = Exclude<T, SideEffect<any>>;
type EffectOfValue<R> = R extends SideEffect<infer E> ? E : never;
type Effects<M extends PipeMode, R> = M extends 'asyncSideEffect' ? EffectOfValue<Awaited<R>>
  : M extends 'sideEffect' ? EffectOfValue<R> : never;
// Passed is the effect of a SideEffect given as the input. It only decides the type of a pipeline without effects of its own.
type WithEffects<R, E, Passed> = [E] extends [never] ? MaybeSideEffect<R, Passed> : R | SideEffect<E | Passed>;
type Output<M extends PipeMode, R, E, Passed> = M extends 'asyncSideEffect' ? Promise<WithEffects<NonSideEffect<Awaited<R>>, E, Passed>>
  : M extends 'sideEffect' ? WithEffects<NonSideEffect<R>, E, Passed>
  : M extends 'async' ? Promise<Awaited<R>> : R;
type Last<Rs extends unknown[], Fallback> = Rs extends [...unknown[], infer R] ? R : Fallback;
// An unused deps parameter contributes unknown to the intersection, not any.
type Dependency<F> = F extends (...args: any[]) => any
  ? Parameters<F>['length'] extends 0 | 1 ? unknown : Parameters<F>[1]
  : unknown;
type Intersect<Ds extends unknown[]> = Ds extends [infer D, ...infer Rest] ? D & Intersect<Rest> : unknown;
type Dependencies<Args extends unknown[]> = Args extends [unknown, ...infer Steps] ? { [K in keyof Steps]: Dependency<Steps[K]> } : [];
type Returns<Args extends unknown[]> = Args extends [unknown, ...infer Steps] ? { [K in keyof Steps]: StepOutput<Steps[K]> } : [];
type DepsCall<M extends PipeMode, D, R, E, Passed = never> = (deps: D) => Output<M, R, E, Passed>;
type RequiredEntry<M extends PipeMode, F, D, R, E> = M extends 'sideEffect' | 'asyncSideEffect'
  ? TakesUnknown<F> extends true
    ? <In, Called = true>(input: In) => DepsCall<M, D, R, E, EffectOfInput<In, Called>>
    : <S extends AnySideEffect = never>(input: SavedInput<F> | PassedOn<S>) => DepsCall<M, D, R, E, EffectOf<S>>
  : (input: FirstInput<F>) => DepsCall<M, D, R, E>;
type OptionalEntry<M extends PipeMode, F, D, R, E> = M extends 'sideEffect' | 'asyncSideEffect'
  ? TakesUnknown<F> extends true
    ? <In, Called = true>(input?: In) => DepsCall<M, D, R, E, EffectOfInput<In, Called>>
    : <S extends AnySideEffect = never>(input?: SavedInput<F> | PassedOn<S>) => DepsCall<M, D, R, E, EffectOf<S>>
  : (input?: FirstInput<F>) => DepsCall<M, D, R, E>;
type Entry<M extends PipeMode, I, D, R, E> = I extends { readonly __from: true }
  ? OptionalEntry<M, FromStep, D, R, E>
  : I extends (...args: infer P) => any
    ? P extends [] ? () => DepsCall<M, D, R, E>
      : number extends P['length'] ? RequiredEntry<M, I, D, R, E>
      : undefined extends FirstInput<I> ? OptionalEntry<M, I, D, R, E>
      : RequiredEntry<M, I, D, R, E>
    : never;
type Result<M extends PipeMode, I, Rs extends unknown[], Ds extends unknown[]> = IsFn<I> extends true
  ? Entry<M, I, Dependency<I> & Intersect<Ds>, Last<Rs, Initial<I>>, Effects<M, Initial<I> | Rs[number]>>
  : DepsCall<M, Intersect<Ds>, Last<Rs, I>, Effects<M, I | Rs[number]>>;
// BEGIN GENERATED SIGNATURES
export type PipeWithDeps<Mode extends PipeMode> = {
  <I>(first: I): Result<Mode, I, [], []>;
  <I = NotInferred, R1 = unknown, D1 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1
  ): Result<Mode, I, [R1], [D1]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2
  ): Result<Mode, I, [R1, R2], [D1, D2]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3
  ): Result<Mode, I, [R1, R2, R3], [D1, D2, D3]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4
  ): Result<Mode, I, [R1, R2, R3, R4], [D1, D2, D3, D4]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5
  ): Result<Mode, I, [R1, R2, R3, R4, R5], [D1, D2, D3, D4, D5]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6], [D1, D2, D3, D4, D5, D6]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7], [D1, D2, D3, D4, D5, D6, D7]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8], [D1, D2, D3, D4, D5, D6, D7, D8]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9], [D1, D2, D3, D4, D5, D6, D7, D8, D9]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown, R25 = unknown, D25 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24,
    s25: (value: Received<NextValue<PipeOf<Mode>, R24>>, deps: D25) => R25
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown, R25 = unknown, D25 = unknown, R26 = unknown, D26 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24,
    s25: (value: Received<NextValue<PipeOf<Mode>, R24>>, deps: D25) => R25,
    s26: (value: Received<NextValue<PipeOf<Mode>, R25>>, deps: D26) => R26
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown, R25 = unknown, D25 = unknown, R26 = unknown, D26 = unknown, R27 = unknown, D27 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24,
    s25: (value: Received<NextValue<PipeOf<Mode>, R24>>, deps: D25) => R25,
    s26: (value: Received<NextValue<PipeOf<Mode>, R25>>, deps: D26) => R26,
    s27: (value: Received<NextValue<PipeOf<Mode>, R26>>, deps: D27) => R27
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown, R25 = unknown, D25 = unknown, R26 = unknown, D26 = unknown, R27 = unknown, D27 = unknown, R28 = unknown, D28 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24,
    s25: (value: Received<NextValue<PipeOf<Mode>, R24>>, deps: D25) => R25,
    s26: (value: Received<NextValue<PipeOf<Mode>, R25>>, deps: D26) => R26,
    s27: (value: Received<NextValue<PipeOf<Mode>, R26>>, deps: D27) => R27,
    s28: (value: Received<NextValue<PipeOf<Mode>, R27>>, deps: D28) => R28
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown, R25 = unknown, D25 = unknown, R26 = unknown, D26 = unknown, R27 = unknown, D27 = unknown, R28 = unknown, D28 = unknown, R29 = unknown, D29 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24,
    s25: (value: Received<NextValue<PipeOf<Mode>, R24>>, deps: D25) => R25,
    s26: (value: Received<NextValue<PipeOf<Mode>, R25>>, deps: D26) => R26,
    s27: (value: Received<NextValue<PipeOf<Mode>, R26>>, deps: D27) => R27,
    s28: (value: Received<NextValue<PipeOf<Mode>, R27>>, deps: D28) => R28,
    s29: (value: Received<NextValue<PipeOf<Mode>, R28>>, deps: D29) => R29
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown, R25 = unknown, D25 = unknown, R26 = unknown, D26 = unknown, R27 = unknown, D27 = unknown, R28 = unknown, D28 = unknown, R29 = unknown, D29 = unknown, R30 = unknown, D30 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24,
    s25: (value: Received<NextValue<PipeOf<Mode>, R24>>, deps: D25) => R25,
    s26: (value: Received<NextValue<PipeOf<Mode>, R25>>, deps: D26) => R26,
    s27: (value: Received<NextValue<PipeOf<Mode>, R26>>, deps: D27) => R27,
    s28: (value: Received<NextValue<PipeOf<Mode>, R27>>, deps: D28) => R28,
    s29: (value: Received<NextValue<PipeOf<Mode>, R28>>, deps: D29) => R29,
    s30: (value: Received<NextValue<PipeOf<Mode>, R29>>, deps: D30) => R30
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29, D30]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown, R25 = unknown, D25 = unknown, R26 = unknown, D26 = unknown, R27 = unknown, D27 = unknown, R28 = unknown, D28 = unknown, R29 = unknown, D29 = unknown, R30 = unknown, D30 = unknown, R31 = unknown, D31 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24,
    s25: (value: Received<NextValue<PipeOf<Mode>, R24>>, deps: D25) => R25,
    s26: (value: Received<NextValue<PipeOf<Mode>, R25>>, deps: D26) => R26,
    s27: (value: Received<NextValue<PipeOf<Mode>, R26>>, deps: D27) => R27,
    s28: (value: Received<NextValue<PipeOf<Mode>, R27>>, deps: D28) => R28,
    s29: (value: Received<NextValue<PipeOf<Mode>, R28>>, deps: D29) => R29,
    s30: (value: Received<NextValue<PipeOf<Mode>, R29>>, deps: D30) => R30,
    s31: (value: Received<NextValue<PipeOf<Mode>, R30>>, deps: D31) => R31
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29, D30, D31]>;
  <I = NotInferred, R1 = unknown, D1 = unknown, R2 = unknown, D2 = unknown, R3 = unknown, D3 = unknown, R4 = unknown, D4 = unknown, R5 = unknown, D5 = unknown, R6 = unknown, D6 = unknown, R7 = unknown, D7 = unknown, R8 = unknown, D8 = unknown, R9 = unknown, D9 = unknown, R10 = unknown, D10 = unknown, R11 = unknown, D11 = unknown, R12 = unknown, D12 = unknown, R13 = unknown, D13 = unknown, R14 = unknown, D14 = unknown, R15 = unknown, D15 = unknown, R16 = unknown, D16 = unknown, R17 = unknown, D17 = unknown, R18 = unknown, D18 = unknown, R19 = unknown, D19 = unknown, R20 = unknown, D20 = unknown, R21 = unknown, D21 = unknown, R22 = unknown, D22 = unknown, R23 = unknown, D23 = unknown, R24 = unknown, D24 = unknown, R25 = unknown, D25 = unknown, R26 = unknown, D26 = unknown, R27 = unknown, D27 = unknown, R28 = unknown, D28 = unknown, R29 = unknown, D29 = unknown, R30 = unknown, D30 = unknown, R31 = unknown, D31 = unknown, R32 = unknown, D32 = unknown>(
    first: I,
    s1: (value: First<PipeOf<Mode>, I>, deps: D1) => R1,
    s2: (value: Received<NextValue<PipeOf<Mode>, R1>>, deps: D2) => R2,
    s3: (value: Received<NextValue<PipeOf<Mode>, R2>>, deps: D3) => R3,
    s4: (value: Received<NextValue<PipeOf<Mode>, R3>>, deps: D4) => R4,
    s5: (value: Received<NextValue<PipeOf<Mode>, R4>>, deps: D5) => R5,
    s6: (value: Received<NextValue<PipeOf<Mode>, R5>>, deps: D6) => R6,
    s7: (value: Received<NextValue<PipeOf<Mode>, R6>>, deps: D7) => R7,
    s8: (value: Received<NextValue<PipeOf<Mode>, R7>>, deps: D8) => R8,
    s9: (value: Received<NextValue<PipeOf<Mode>, R8>>, deps: D9) => R9,
    s10: (value: Received<NextValue<PipeOf<Mode>, R9>>, deps: D10) => R10,
    s11: (value: Received<NextValue<PipeOf<Mode>, R10>>, deps: D11) => R11,
    s12: (value: Received<NextValue<PipeOf<Mode>, R11>>, deps: D12) => R12,
    s13: (value: Received<NextValue<PipeOf<Mode>, R12>>, deps: D13) => R13,
    s14: (value: Received<NextValue<PipeOf<Mode>, R13>>, deps: D14) => R14,
    s15: (value: Received<NextValue<PipeOf<Mode>, R14>>, deps: D15) => R15,
    s16: (value: Received<NextValue<PipeOf<Mode>, R15>>, deps: D16) => R16,
    s17: (value: Received<NextValue<PipeOf<Mode>, R16>>, deps: D17) => R17,
    s18: (value: Received<NextValue<PipeOf<Mode>, R17>>, deps: D18) => R18,
    s19: (value: Received<NextValue<PipeOf<Mode>, R18>>, deps: D19) => R19,
    s20: (value: Received<NextValue<PipeOf<Mode>, R19>>, deps: D20) => R20,
    s21: (value: Received<NextValue<PipeOf<Mode>, R20>>, deps: D21) => R21,
    s22: (value: Received<NextValue<PipeOf<Mode>, R21>>, deps: D22) => R22,
    s23: (value: Received<NextValue<PipeOf<Mode>, R22>>, deps: D23) => R23,
    s24: (value: Received<NextValue<PipeOf<Mode>, R23>>, deps: D24) => R24,
    s25: (value: Received<NextValue<PipeOf<Mode>, R24>>, deps: D25) => R25,
    s26: (value: Received<NextValue<PipeOf<Mode>, R25>>, deps: D26) => R26,
    s27: (value: Received<NextValue<PipeOf<Mode>, R26>>, deps: D27) => R27,
    s28: (value: Received<NextValue<PipeOf<Mode>, R27>>, deps: D28) => R28,
    s29: (value: Received<NextValue<PipeOf<Mode>, R28>>, deps: D29) => R29,
    s30: (value: Received<NextValue<PipeOf<Mode>, R29>>, deps: D30) => R30,
    s31: (value: Received<NextValue<PipeOf<Mode>, R30>>, deps: D31) => R31,
    s32: (value: Received<NextValue<PipeOf<Mode>, R31>>, deps: D32) => R32
  ): Result<Mode, I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31, R32], [D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, D16, D17, D18, D19, D20, D21, D22, D23, D24, D25, D26, D27, D28, D29, D30, D31, D32]>;
  <Args extends [unknown, ...Step[]]>(...args: CheckedArgs<PipeOf<Mode>, Args, DepsStep>): Result<Mode, Args[0], Returns<Args>, Dependencies<Args>>;
};
// END GENERATED SIGNATURES

// Deprecated aliases carry their base brand, so every alias shares this signature set.
function pipeWithDeps(pipeFn: typeof pipeAsyncSideEffect): PipeWithDeps<'asyncSideEffect'>;
function pipeWithDeps(pipeFn: typeof pipeSideEffect): PipeWithDeps<'sideEffect'>;
function pipeWithDeps(pipeFn: typeof pipeAsync): PipeWithDeps<'async'>;
function pipeWithDeps(pipeFn: typeof pipe): PipeWithDeps<'sync'>;
function pipeWithDeps(pipeFn: (...args: any[]) => any) {
  return (...args: AnyFn[]) => {
    if (typeof args[0] === 'function') {
      const steps = args;
      return (input?: unknown) => (deps: unknown) => {
        const wrapped = steps.map((fn) => ((value: unknown) => fn(value, deps)) as AnyFn);
        return pipeFn(input, ...wrapped);
      };
    }

    const [input, ...steps] = args;
    return (deps: unknown) => {
      const wrapped = steps.map((fn) => ((value: unknown) => fn(value, deps)) as AnyFn);
      return pipeFn(input, ...wrapped);
    };
  };
}

export default pipeWithDeps;
