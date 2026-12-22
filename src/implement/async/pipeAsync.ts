import type { FromFn } from '../composition/from';
import type { CheckedArgs, CheckedSteps, First, FirstReturn, IsFn, NotInferred, Received, Step, StepReturns } from '../composition/pipeCheck';

/** pipeAsync - 비동기 함수 합성 */
type AsyncOrSync<A, R> = (a: A) => R | Promise<R>;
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
  ? PipeAsyncEntry<I, Last<Rs, Awaited<FirstReturn<I>>>>
  : Promise<Last<Rs, I>>;
function pipeAsync<T>(first: FromFn<T>): (input?: unknown) => Promise<Awaited<T>>;
function pipeAsync<Args extends [] | [unknown?], R>(first: (...args: Args) => R): (...args: Args) => Promise<Awaited<R>>;
function pipeAsync<I>(first: I): Result<I, []>;
function pipeAsync<I = NotInferred, R1 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>
): Result<I, [R1]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>
): Result<I, [R1, R2]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>
): Result<I, [R1, R2, R3]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>
): Result<I, [R1, R2, R3, R4]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>
): Result<I, [R1, R2, R3, R4, R5]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>
): Result<I, [R1, R2, R3, R4, R5, R6]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>
): Result<I, [R1, R2, R3, R4, R5, R6, R7]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>,
  s25: AsyncOrSync<Received<R24>, R25>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>,
  s25: AsyncOrSync<Received<R24>, R25>,
  s26: AsyncOrSync<Received<R25>, R26>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>,
  s25: AsyncOrSync<Received<R24>, R25>,
  s26: AsyncOrSync<Received<R25>, R26>,
  s27: AsyncOrSync<Received<R26>, R27>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>,
  s25: AsyncOrSync<Received<R24>, R25>,
  s26: AsyncOrSync<Received<R25>, R26>,
  s27: AsyncOrSync<Received<R26>, R27>,
  s28: AsyncOrSync<Received<R27>, R28>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>,
  s25: AsyncOrSync<Received<R24>, R25>,
  s26: AsyncOrSync<Received<R25>, R26>,
  s27: AsyncOrSync<Received<R26>, R27>,
  s28: AsyncOrSync<Received<R27>, R28>,
  s29: AsyncOrSync<Received<R28>, R29>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>,
  s25: AsyncOrSync<Received<R24>, R25>,
  s26: AsyncOrSync<Received<R25>, R26>,
  s27: AsyncOrSync<Received<R26>, R27>,
  s28: AsyncOrSync<Received<R27>, R28>,
  s29: AsyncOrSync<Received<R28>, R29>,
  s30: AsyncOrSync<Received<R29>, R30>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown, R31 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>,
  s25: AsyncOrSync<Received<R24>, R25>,
  s26: AsyncOrSync<Received<R25>, R26>,
  s27: AsyncOrSync<Received<R26>, R27>,
  s28: AsyncOrSync<Received<R27>, R28>,
  s29: AsyncOrSync<Received<R28>, R29>,
  s30: AsyncOrSync<Received<R29>, R30>,
  s31: AsyncOrSync<Received<R30>, R31>
): Result<I, [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, R13, R14, R15, R16, R17, R18, R19, R20, R21, R22, R23, R24, R25, R26, R27, R28, R29, R30, R31]>;
function pipeAsync<I = NotInferred, R1 = unknown, R2 = unknown, R3 = unknown, R4 = unknown, R5 = unknown, R6 = unknown, R7 = unknown, R8 = unknown, R9 = unknown, R10 = unknown, R11 = unknown, R12 = unknown, R13 = unknown, R14 = unknown, R15 = unknown, R16 = unknown, R17 = unknown, R18 = unknown, R19 = unknown, R20 = unknown, R21 = unknown, R22 = unknown, R23 = unknown, R24 = unknown, R25 = unknown, R26 = unknown, R27 = unknown, R28 = unknown, R29 = unknown, R30 = unknown, R31 = unknown, R32 = unknown>(
  first: I,
  s1: AsyncOrSync<First<'pipeAsync', I>, R1>,
  s2: AsyncOrSync<Received<R1>, R2>,
  s3: AsyncOrSync<Received<R2>, R3>,
  s4: AsyncOrSync<Received<R3>, R4>,
  s5: AsyncOrSync<Received<R4>, R5>,
  s6: AsyncOrSync<Received<R5>, R6>,
  s7: AsyncOrSync<Received<R6>, R7>,
  s8: AsyncOrSync<Received<R7>, R8>,
  s9: AsyncOrSync<Received<R8>, R9>,
  s10: AsyncOrSync<Received<R9>, R10>,
  s11: AsyncOrSync<Received<R10>, R11>,
  s12: AsyncOrSync<Received<R11>, R12>,
  s13: AsyncOrSync<Received<R12>, R13>,
  s14: AsyncOrSync<Received<R13>, R14>,
  s15: AsyncOrSync<Received<R14>, R15>,
  s16: AsyncOrSync<Received<R15>, R16>,
  s17: AsyncOrSync<Received<R16>, R17>,
  s18: AsyncOrSync<Received<R17>, R18>,
  s19: AsyncOrSync<Received<R18>, R19>,
  s20: AsyncOrSync<Received<R19>, R20>,
  s21: AsyncOrSync<Received<R20>, R21>,
  s22: AsyncOrSync<Received<R21>, R22>,
  s23: AsyncOrSync<Received<R22>, R23>,
  s24: AsyncOrSync<Received<R23>, R24>,
  s25: AsyncOrSync<Received<R24>, R25>,
  s26: AsyncOrSync<Received<R25>, R26>,
  s27: AsyncOrSync<Received<R26>, R27>,
  s28: AsyncOrSync<Received<R27>, R28>,
  s29: AsyncOrSync<Received<R28>, R29>,
  s30: AsyncOrSync<Received<R29>, R30>,
  s31: AsyncOrSync<Received<R30>, R31>,
  s32: AsyncOrSync<Received<R31>, R32>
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
