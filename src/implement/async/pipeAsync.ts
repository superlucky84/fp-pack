import type { FromFn } from '../composition/from';
import type { AsyncReturn, CheckedArgs, CheckedSteps, First, FirstReturn, IsFn, NotInferred, Received, Step, StepReturns } from '../composition/pipeCheck';

/** pipeAsync - 비동기 함수 합성 */
type FnInput<F> = F extends (a: infer A) => any ? A : never;
// Function-first entry: from() and zero-arg first steps keep their own call shapes.
// Rest-only functions such as `(...args: any[]) => R` are not zero-arg.
type IsZeroArg<F> = F extends (...args: infer P) => any ? (P extends [] ? true : false) : false;
type IsOptionalArg<F> = F extends (...args: infer P) => any
  ? number extends P["length"] ? false : [] extends P ? true : false
  : false;
type PipeAsyncEntry<F1, R> = F1 extends { readonly __from: true }
  ? (input?: unknown) => Promise<R>
  : IsZeroArg<F1> extends true
    ? () => Promise<R>
    : IsOptionalArg<F1> extends true
      ? (a?: FnInput<F1>) => Promise<R>
      : (a: FnInput<F1>) => Promise<R>;
// One signature per arity serves both call styles (data-first and function-first),
// so no overload can pre-type the other style's lambdas. Regenerate with scripts/generate-pipe-overloads.mjs.
type Last<Rs extends any[], Fallback> = Rs extends [...any[], infer L] ? L : Fallback;
type Result<I, Rs extends any[]> = IsFn<I> extends true
  ? PipeAsyncEntry<I, Awaited<Last<Rs, FirstReturn<I>>>>
  : Promise<Awaited<Last<Rs, I>>>;
function pipeAsync<T>(first: FromFn<T>): (input?: unknown) => Promise<Awaited<T>>;
function pipeAsync<Args extends [] | [unknown?], R>(first: (...args: Args) => R): (...args: Args) => Promise<Awaited<R>>;
function pipeAsync<I>(first: I): Result<I, []>;
function pipeAsync<I = NotInferred, R1 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>
): Result<I, [R1]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>
): Result<I, [R1, R2]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>
): Result<I, [R1, R2, R3]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>
): Result<I, [R1, R2, R3, R4]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>
): Result<I, [R1, R2, R3, R4, R5]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>
): Result<I, [R1, R2, R3, R4, R5, R6]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>
): Result<I, [R1, R2, R3, R4, R5, R6, R7]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>,
  s25: (value: Received<R24, 'pipeAsync'>) => AsyncReturn<R25>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>,
  s25: (value: Received<R24, 'pipeAsync'>) => AsyncReturn<R25>,
  s26: (value: Received<R25, 'pipeAsync'>) => AsyncReturn<R26>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>,
  s25: (value: Received<R24, 'pipeAsync'>) => AsyncReturn<R25>,
  s26: (value: Received<R25, 'pipeAsync'>) => AsyncReturn<R26>,
  s27: (value: Received<R26, 'pipeAsync'>) => AsyncReturn<R27>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>,
  s25: (value: Received<R24, 'pipeAsync'>) => AsyncReturn<R25>,
  s26: (value: Received<R25, 'pipeAsync'>) => AsyncReturn<R26>,
  s27: (value: Received<R26, 'pipeAsync'>) => AsyncReturn<R27>,
  s28: (value: Received<R27, 'pipeAsync'>) => AsyncReturn<R28>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>,
  s25: (value: Received<R24, 'pipeAsync'>) => AsyncReturn<R25>,
  s26: (value: Received<R25, 'pipeAsync'>) => AsyncReturn<R26>,
  s27: (value: Received<R26, 'pipeAsync'>) => AsyncReturn<R27>,
  s28: (value: Received<R27, 'pipeAsync'>) => AsyncReturn<R28>,
  s29: (value: Received<R28, 'pipeAsync'>) => AsyncReturn<R29>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>,
  s25: (value: Received<R24, 'pipeAsync'>) => AsyncReturn<R25>,
  s26: (value: Received<R25, 'pipeAsync'>) => AsyncReturn<R26>,
  s27: (value: Received<R26, 'pipeAsync'>) => AsyncReturn<R27>,
  s28: (value: Received<R27, 'pipeAsync'>) => AsyncReturn<R28>,
  s29: (value: Received<R28, 'pipeAsync'>) => AsyncReturn<R29>,
  s30: (value: Received<R29, 'pipeAsync'>) => AsyncReturn<R30>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown, R31 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>,
  s25: (value: Received<R24, 'pipeAsync'>) => AsyncReturn<R25>,
  s26: (value: Received<R25, 'pipeAsync'>) => AsyncReturn<R26>,
  s27: (value: Received<R26, 'pipeAsync'>) => AsyncReturn<R27>,
  s28: (value: Received<R27, 'pipeAsync'>) => AsyncReturn<R28>,
  s29: (value: Received<R28, 'pipeAsync'>) => AsyncReturn<R29>,
  s30: (value: Received<R29, 'pipeAsync'>) => AsyncReturn<R30>,
  s31: (value: Received<R30, 'pipeAsync'>) => AsyncReturn<R31>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown, R31 = unknown, R32 = unknown>(
  first: I,
  s1: (value: First<'pipeAsync', I>) => AsyncReturn<R1>,
  s2: (value: Received<R1, 'pipeAsync'>) => AsyncReturn<R2>,
  s3: (value: Received<R2, 'pipeAsync'>) => AsyncReturn<R3>,
  s4: (value: Received<R3, 'pipeAsync'>) => AsyncReturn<R4>,
  s5: (value: Received<R4, 'pipeAsync'>) => AsyncReturn<R5>,
  s6: (value: Received<R5, 'pipeAsync'>) => AsyncReturn<R6>,
  s7: (value: Received<R6, 'pipeAsync'>) => AsyncReturn<R7>,
  s8: (value: Received<R7, 'pipeAsync'>) => AsyncReturn<R8>,
  s9: (value: Received<R8, 'pipeAsync'>) => AsyncReturn<R9>,
  s10: (value: Received<R9, 'pipeAsync'>) => AsyncReturn<R10>,
  s11: (value: Received<R10, 'pipeAsync'>) => AsyncReturn<R11>,
  s12: (value: Received<R11, 'pipeAsync'>) => AsyncReturn<R12>,
  s13: (value: Received<R12, 'pipeAsync'>) => AsyncReturn<R13>,
  s14: (value: Received<R13, 'pipeAsync'>) => AsyncReturn<R14>,
  s15: (value: Received<R14, 'pipeAsync'>) => AsyncReturn<R15>,
  s16: (value: Received<R15, 'pipeAsync'>) => AsyncReturn<R16>,
  s17: (value: Received<R16, 'pipeAsync'>) => AsyncReturn<R17>,
  s18: (value: Received<R17, 'pipeAsync'>) => AsyncReturn<R18>,
  s19: (value: Received<R18, 'pipeAsync'>) => AsyncReturn<R19>,
  s20: (value: Received<R19, 'pipeAsync'>) => AsyncReturn<R20>,
  s21: (value: Received<R20, 'pipeAsync'>) => AsyncReturn<R21>,
  s22: (value: Received<R21, 'pipeAsync'>) => AsyncReturn<R22>,
  s23: (value: Received<R22, 'pipeAsync'>) => AsyncReturn<R23>,
  s24: (value: Received<R23, 'pipeAsync'>) => AsyncReturn<R24>,
  s25: (value: Received<R24, 'pipeAsync'>) => AsyncReturn<R25>,
  s26: (value: Received<R25, 'pipeAsync'>) => AsyncReturn<R26>,
  s27: (value: Received<R26, 'pipeAsync'>) => AsyncReturn<R27>,
  s28: (value: Received<R27, 'pipeAsync'>) => AsyncReturn<R28>,
  s29: (value: Received<R28, 'pipeAsync'>) => AsyncReturn<R29>,
  s30: (value: Received<R29, 'pipeAsync'>) => AsyncReturn<R30>,
  s31: (value: Received<R30, 'pipeAsync'>) => AsyncReturn<R31>,
  s32: (value: Received<R31, 'pipeAsync'>) => AsyncReturn<R32>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31, R32]>;

function pipeAsync<Args extends [unknown, ...Step[]]>(
  ...args: CheckedArgs<'pipeAsync', Args>
): Result<Args[0], StepReturns<'pipeAsync', Args>>;
function pipeAsync<I, Steps extends [Step, ...Step[]]>(
  input: I,
  ...steps: CheckedSteps<'pipeAsync', I, Steps>
): Result<I, StepReturns<'pipeAsync', [I, ...Steps]>>;
function pipeAsync(...args: Array<any>) {
  const run = async (value: any, funcs: Array<(arg: any) => any>) => {
    let acc = value;
    for (const fn of funcs) {
      acc = await fn(acc);
    }
    return acc;
  };

  if (args.length === 0) {
    return Promise.resolve(undefined);
  }
  const [input, ...rest] = args as [any, ...Array<(arg: any) => any>];
  if (typeof input === 'function') {
    const funcs = [input, ...rest];
    return (value: any) => run(value, funcs);
  }

  return run(input, rest);
}

const pipeAsyncWithBrand = pipeAsync as typeof pipeAsync & { readonly __pipe_async: true };
Object.defineProperty(pipeAsyncWithBrand, '__pipe_async', { value: true });

export default pipeAsyncWithBrand;
