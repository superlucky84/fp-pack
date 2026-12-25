export { default as pipe } from './pipe';
export { default as pipeStrict } from './pipeStrict';
export { default as pipeHint } from './pipeHint';
export { default as pipeWithDeps } from './pipeWithDeps';
export type { PipeWithDeps } from './pipeWithDeps';
// TypeScript writes these names into the declaration files of a library that exports a pipeline or
// a function that uses one. Its build fails when one is missing (publicTypes.test.ts), and files
// that are already published need them: do not remove or rename a name here.
export type { AnySideEffect, EffectOf, EffectOfInput, MaybeSideEffect, PassedOn } from './savedPipeline';
export type {
  FirstInput as PipeFirstInput,
  FromStep as PipeFromStep,
  SavedInput as PipeSavedInput,
  TakesUnknown as PipeTakesUnknown,
} from './savedPipeline';
export type {
  AsyncReturn as PipeAsyncReturn,
  CheckedArgs as PipeCheckedArgs,
  CheckedSteps as PipeCheckedSteps,
  First as PipeFirst,
  FirstReturn as PipeFirstReturn,
  Head as PipeHead,
  IsFn as PipeIsFn,
  NextValue as PipeNextValue,
  NotInferred as PipeNotInferred,
  PipeError,
  PipeName,
  Received as PipeReceived,
  SyncReceived as PipeSyncReceived,
  Step as PipeStep,
  StepReturns as PipeStepReturns,
} from './pipeCheck';
export { default as pipeSideEffect, type PipeSideEffect } from './pipeSideEffect';
export { default as pipeSideEffectStrict } from './pipeSideEffectStrict';
export { default as compose } from './compose';
export { default as curry } from './curry';
export type { Curried, Curry2, Curry3, Curry4, Curry5, CurryVariadic } from './curry';
export { default as curryN } from './curryN';
export type { CurriedN, CurriedArgs, CurryArity } from './curryN';
export { default as partial } from './partial';
export { default as flip } from './flip';
export { default as complement } from './complement';
export type { Kept as GuardKept, GuardRest, ArrayKept } from './kept';
export { default as identity } from './identity';
export { default as constant } from './constant';
export { default as from } from './from';
export type { FromFn } from './from';
export { default as tap } from './tap';
export { default as tap0 } from './tap0';
export { default as once } from './once';
export { default as memoize } from './memoize';
export { default as SideEffect } from './sideEffect';
export { SideEffect as SideEffectClass } from './sideEffect';
export { isSideEffect, matchSideEffect, runPipeResult } from './sideEffect';
export type { MatchHandlers, RunResult as PipeRunResult } from './sideEffect';
