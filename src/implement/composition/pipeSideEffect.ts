import SideEffect, { isSideEffect } from './sideEffect';
import type { CheckedArgs, CheckedSteps, First, FirstReturn, IsFn, NotInferred, Received, Step, StepReturns } from './pipeCheck';
import type { AnySideEffect, EffectOf, EffectOfInput, FromStep, MaybeSideEffect, PassedOn, SavedInput, TakesUnknown } from './savedPipeline';

type NonSideEffect<T> = Exclude<T, SideEffect<any>>;

type EffectOfValue<T> = T extends SideEffect<infer E> ? E : never;
type EffectsOfValues<Values extends any[]> = EffectOfValue<Values[number]>;

// One signature per saved pipeline; see savedPipeline.ts. Resolved eagerly (conditional on E) so
// hovers show the signature instead of an alias.
type EffectUnarySignatures<F, R, E> = [E] extends [never]
  ? TakesUnknown<F> extends true
    ? <In, Called = true>(input: In) => MaybeSideEffect<R, EffectOfInput<In, Called>>
    : <S extends AnySideEffect = never>(input: SavedInput<F> | PassedOn<S>) => MaybeSideEffect<R, EffectOf<S>>
  : TakesUnknown<F> extends true
    ? <In, Called = true>(input: In) => R | SideEffect<E | EffectOfInput<In, Called>>
    : <S extends AnySideEffect = never>(input: SavedInput<F> | PassedOn<S>) => R | SideEffect<E | EffectOf<S>>;
type EffectUnarySignaturesOptional<F, R, E> = [E] extends [never]
  ? TakesUnknown<F> extends true
    ? <In, Called = true>(input?: In) => MaybeSideEffect<R, EffectOfInput<In, Called>>
    : <S extends AnySideEffect = never>(input?: SavedInput<F> | PassedOn<S>) => MaybeSideEffect<R, EffectOf<S>>
  : TakesUnknown<F> extends true
    ? <In, Called = true>(input?: In) => R | SideEffect<E | EffectOfInput<In, Called>>
    : <S extends AnySideEffect = never>(input?: SavedInput<F> | PassedOn<S>) => R | SideEffect<E | EffectOf<S>>;
// Function-first entry: from() and zero-arg first steps keep their own call shapes.
// Rest-only functions such as `(...args: any[]) => R` are not zero-arg.
type IsZeroArg<F> = F extends (...args: infer P) => any ? (P extends [] ? true : false) : false;
type IsOptionalArg<F> = F extends (...args: infer P) => any
  ? number extends P["length"] ? false : [] extends P ? true : false
  : false;
type EffectEntry<F1, R, Values extends any[]> = F1 extends { readonly __from: true }
  ? EffectUnarySignaturesOptional<FromStep, NonSideEffect<R>, EffectsOfValues<Values>>
  : IsZeroArg<F1> extends true
    ? () => MaybeSideEffect<NonSideEffect<R>, EffectsOfValues<Values>>
    : IsOptionalArg<F1> extends true
      ? EffectUnarySignaturesOptional<F1, NonSideEffect<R>, EffectsOfValues<Values>>
      : EffectUnarySignatures<F1, NonSideEffect<R>, EffectsOfValues<Values>>;
// One signature per arity serves both call styles (data-first and function-first),
// so no overload can pre-type the other style's lambdas. Regenerate with scripts/generate-pipe-overloads.mjs.
type Last<Rs extends any[], Fallback> = Rs extends [...any[], infer L] ? L : Fallback;
type Result<I, Rs extends any[]> = IsFn<I> extends true
  ? EffectEntry<I, Last<Rs, FirstReturn<I>>, [FirstReturn<I>, ...Rs]>
  : MaybeSideEffect<NonSideEffect<Last<Rs, I>>, EffectsOfValues<[I, ...Rs]>>;
function pipeSideEffect<I>(first: I): Result<I, []>;
function pipeSideEffect<I = NotInferred, R1 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1
): Result<I, [R1]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2
): Result<I, [R1, R2]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3
): Result<I, [R1, R2, R3]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4
): Result<I, [R1, R2, R3, R4]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5
): Result<I, [R1, R2, R3, R4, R5]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6
): Result<I, [R1, R2, R3, R4, R5, R6]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7
): Result<I, [R1, R2, R3, R4, R5, R6, R7]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24,
  s25: (value: Received<R24, 'pipeSideEffect'>) => R25
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24,
  s25: (value: Received<R24, 'pipeSideEffect'>) => R25,
  s26: (value: Received<R25, 'pipeSideEffect'>) => R26
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24,
  s25: (value: Received<R24, 'pipeSideEffect'>) => R25,
  s26: (value: Received<R25, 'pipeSideEffect'>) => R26,
  s27: (value: Received<R26, 'pipeSideEffect'>) => R27
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24,
  s25: (value: Received<R24, 'pipeSideEffect'>) => R25,
  s26: (value: Received<R25, 'pipeSideEffect'>) => R26,
  s27: (value: Received<R26, 'pipeSideEffect'>) => R27,
  s28: (value: Received<R27, 'pipeSideEffect'>) => R28
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24,
  s25: (value: Received<R24, 'pipeSideEffect'>) => R25,
  s26: (value: Received<R25, 'pipeSideEffect'>) => R26,
  s27: (value: Received<R26, 'pipeSideEffect'>) => R27,
  s28: (value: Received<R27, 'pipeSideEffect'>) => R28,
  s29: (value: Received<R28, 'pipeSideEffect'>) => R29
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24,
  s25: (value: Received<R24, 'pipeSideEffect'>) => R25,
  s26: (value: Received<R25, 'pipeSideEffect'>) => R26,
  s27: (value: Received<R26, 'pipeSideEffect'>) => R27,
  s28: (value: Received<R27, 'pipeSideEffect'>) => R28,
  s29: (value: Received<R28, 'pipeSideEffect'>) => R29,
  s30: (value: Received<R29, 'pipeSideEffect'>) => R30
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown, R31 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24,
  s25: (value: Received<R24, 'pipeSideEffect'>) => R25,
  s26: (value: Received<R25, 'pipeSideEffect'>) => R26,
  s27: (value: Received<R26, 'pipeSideEffect'>) => R27,
  s28: (value: Received<R27, 'pipeSideEffect'>) => R28,
  s29: (value: Received<R28, 'pipeSideEffect'>) => R29,
  s30: (value: Received<R29, 'pipeSideEffect'>) => R30,
  s31: (value: Received<R30, 'pipeSideEffect'>) => R31
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31]>;
function pipeSideEffect<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown, R31 = unknown, R32 = unknown>(
  first: I,
  s1: (value: First<'pipeSideEffect', I>) => R1,
  s2: (value: Received<R1, 'pipeSideEffect'>) => R2,
  s3: (value: Received<R2, 'pipeSideEffect'>) => R3,
  s4: (value: Received<R3, 'pipeSideEffect'>) => R4,
  s5: (value: Received<R4, 'pipeSideEffect'>) => R5,
  s6: (value: Received<R5, 'pipeSideEffect'>) => R6,
  s7: (value: Received<R6, 'pipeSideEffect'>) => R7,
  s8: (value: Received<R7, 'pipeSideEffect'>) => R8,
  s9: (value: Received<R8, 'pipeSideEffect'>) => R9,
  s10: (value: Received<R9, 'pipeSideEffect'>) => R10,
  s11: (value: Received<R10, 'pipeSideEffect'>) => R11,
  s12: (value: Received<R11, 'pipeSideEffect'>) => R12,
  s13: (value: Received<R12, 'pipeSideEffect'>) => R13,
  s14: (value: Received<R13, 'pipeSideEffect'>) => R14,
  s15: (value: Received<R14, 'pipeSideEffect'>) => R15,
  s16: (value: Received<R15, 'pipeSideEffect'>) => R16,
  s17: (value: Received<R16, 'pipeSideEffect'>) => R17,
  s18: (value: Received<R17, 'pipeSideEffect'>) => R18,
  s19: (value: Received<R18, 'pipeSideEffect'>) => R19,
  s20: (value: Received<R19, 'pipeSideEffect'>) => R20,
  s21: (value: Received<R20, 'pipeSideEffect'>) => R21,
  s22: (value: Received<R21, 'pipeSideEffect'>) => R22,
  s23: (value: Received<R22, 'pipeSideEffect'>) => R23,
  s24: (value: Received<R23, 'pipeSideEffect'>) => R24,
  s25: (value: Received<R24, 'pipeSideEffect'>) => R25,
  s26: (value: Received<R25, 'pipeSideEffect'>) => R26,
  s27: (value: Received<R26, 'pipeSideEffect'>) => R27,
  s28: (value: Received<R27, 'pipeSideEffect'>) => R28,
  s29: (value: Received<R28, 'pipeSideEffect'>) => R29,
  s30: (value: Received<R29, 'pipeSideEffect'>) => R30,
  s31: (value: Received<R30, 'pipeSideEffect'>) => R31,
  s32: (value: Received<R31, 'pipeSideEffect'>) => R32
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31, R32]>;

function pipeSideEffect<Args extends [unknown, ...Step[]]>(
  ...args: CheckedArgs<'pipeSideEffect', Args>
): Result<Args[0], StepReturns<'pipeSideEffect', Args>>;
function pipeSideEffect<I, Steps extends [Step, ...Step[]]>(
  input: I,
  ...steps: CheckedSteps<'pipeSideEffect', I, Steps>
): Result<I, StepReturns<'pipeSideEffect', [I, ...Steps]>>;
function pipeSideEffect(...args: Array<any>) {
  const run = (init: any, funcs: Array<(input: any) => any>) => {
    let acc = init;
    for (const fn of funcs) {
      if (isSideEffect(acc)) {
        return acc;
      }
      acc = fn(acc);
    }
    return acc;
  };

  if (args.length === 0) {
    return undefined;
  }
  const [input, ...rest] = args as [any, ...Array<(input: any) => any>];
  if (typeof input === 'function') {
    const funcs = [input, ...rest];
    return (init?: any) => run(init, funcs);
  }

  return run(input, rest);
}

// Keep the overloads named when a consumer exports this value in a declaration file.
export type PipeSideEffect = typeof pipeSideEffect & { readonly __pipe_side_effect: true };
const pipeSideEffectWithBrand = pipeSideEffect as PipeSideEffect;
Object.defineProperty(pipeSideEffectWithBrand, '__pipe_side_effect', { value: true });

export default pipeSideEffectWithBrand;
