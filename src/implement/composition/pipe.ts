import type { FromFn } from './from';
import type { CheckedArgs, CheckedSteps, First, FirstReturn, IsFn, NotInferred, SyncReceived as Received, Step, StepReturns } from './pipeCheck';
type FnInput<F> = F extends (a: infer A) => any ? A : never;
// Function-first entry: from() and zero-arg first steps keep their own call shapes.
// Rest-only functions such as `(...args: any[]) => R` are not zero-arg.
type IsZeroArg<F> = F extends (...args: infer P) => any ? (P extends [] ? true : false) : false;
type IsOptionalArg<F> = F extends (...args: infer P) => any
  ? number extends P["length"] ? false : [] extends P ? true : false
  : false;
type PipeEntry<F1, R> = F1 extends { readonly __from: true }
  ? (input?: unknown) => R
  : IsZeroArg<F1> extends true
    ? () => R
    : IsOptionalArg<F1> extends true
      ? (a?: FnInput<F1>) => R
      : (a: FnInput<F1>) => R;
// One signature per arity serves both call styles (data-first and function-first),
// so no overload can pre-type the other style's lambdas. Regenerate with scripts/generate-pipe-overloads.mjs.
type Last<Rs extends any[], Fallback> = Rs extends [...any[], infer L] ? L : Fallback;
type Result<I, Rs extends any[]> = IsFn<I> extends true
  ? PipeEntry<I, Last<Rs, FirstReturn<I>>>
  : Last<Rs, I>;
function pipe<T>(first: FromFn<T>): (input?: unknown) => T;
function pipe<Args extends [] | [unknown?], R>(first: (...args: Args) => R): (...args: Args) => R;
function pipe<I>(first: I): Result<I, []>;
function pipe<I = NotInferred, R1 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1
): Result<I, [R1]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2
): Result<I, [R1, R2]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3
): Result<I, [R1, R2, R3]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4
): Result<I, [R1, R2, R3, R4]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5
): Result<I, [R1, R2, R3, R4, R5]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6
): Result<I, [R1, R2, R3, R4, R5, R6]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7
): Result<I, [R1, R2, R3, R4, R5, R6, R7]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24,
  s25: (value: Received<R24>) => R25
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24,
  s25: (value: Received<R24>) => R25,
  s26: (value: Received<R25>) => R26
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24,
  s25: (value: Received<R24>) => R25,
  s26: (value: Received<R25>) => R26,
  s27: (value: Received<R26>) => R27
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24,
  s25: (value: Received<R24>) => R25,
  s26: (value: Received<R25>) => R26,
  s27: (value: Received<R26>) => R27,
  s28: (value: Received<R27>) => R28
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24,
  s25: (value: Received<R24>) => R25,
  s26: (value: Received<R25>) => R26,
  s27: (value: Received<R26>) => R27,
  s28: (value: Received<R27>) => R28,
  s29: (value: Received<R28>) => R29
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24,
  s25: (value: Received<R24>) => R25,
  s26: (value: Received<R25>) => R26,
  s27: (value: Received<R26>) => R27,
  s28: (value: Received<R27>) => R28,
  s29: (value: Received<R28>) => R29,
  s30: (value: Received<R29>) => R30
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown, R31 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24,
  s25: (value: Received<R24>) => R25,
  s26: (value: Received<R25>) => R26,
  s27: (value: Received<R26>) => R27,
  s28: (value: Received<R27>) => R28,
  s29: (value: Received<R28>) => R29,
  s30: (value: Received<R29>) => R30,
  s31: (value: Received<R30>) => R31
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31]>;
function pipe<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown, R31 = unknown, R32 = unknown>(
  first: I,
  s1: (value: First<'pipe', I>) => R1,
  s2: (value: Received<R1>) => R2,
  s3: (value: Received<R2>) => R3,
  s4: (value: Received<R3>) => R4,
  s5: (value: Received<R4>) => R5,
  s6: (value: Received<R5>) => R6,
  s7: (value: Received<R6>) => R7,
  s8: (value: Received<R7>) => R8,
  s9: (value: Received<R8>) => R9,
  s10: (value: Received<R9>) => R10,
  s11: (value: Received<R10>) => R11,
  s12: (value: Received<R11>) => R12,
  s13: (value: Received<R12>) => R13,
  s14: (value: Received<R13>) => R14,
  s15: (value: Received<R14>) => R15,
  s16: (value: Received<R15>) => R16,
  s17: (value: Received<R16>) => R17,
  s18: (value: Received<R17>) => R18,
  s19: (value: Received<R18>) => R19,
  s20: (value: Received<R19>) => R20,
  s21: (value: Received<R20>) => R21,
  s22: (value: Received<R21>) => R22,
  s23: (value: Received<R22>) => R23,
  s24: (value: Received<R23>) => R24,
  s25: (value: Received<R24>) => R25,
  s26: (value: Received<R25>) => R26,
  s27: (value: Received<R26>) => R27,
  s28: (value: Received<R27>) => R28,
  s29: (value: Received<R28>) => R29,
  s30: (value: Received<R29>) => R30,
  s31: (value: Received<R30>) => R31,
  s32: (value: Received<R31>) => R32
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31, R32]>;

function pipe<Args extends [unknown, ...Step[]]>(
  ...args: CheckedArgs<'pipe', Args>
): Result<Args[0], StepReturns<'pipe', Args>>;
function pipe<I, Steps extends [Step, ...Step[]]>(
  input: I,
  ...steps: CheckedSteps<'pipe', I, Steps>
): Result<I, StepReturns<'pipe', [I, ...Steps]>>;
function pipe(...args: Array<any>) {
  if (args.length === 0) {
    return undefined;
  }
  const [input, ...rest] = args as [any, ...Array<(input: any) => any>];
  if (typeof input === 'function') {
    const funcs = [input, ...rest];
    return (init: any) => funcs.reduce((acc, fn) => fn(acc), init);
  }
  return rest.reduce((acc, fn) => fn(acc), input);
}

const pipeWithBrand = pipe as typeof pipe & { readonly __pipe: true };
Object.defineProperty(pipeWithBrand, '__pipe', { value: true });

export default pipeWithBrand;
