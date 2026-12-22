// runPipeResult takes the Promise of an async pipeline. isSideEffect and matchSideEffect
// reject it (see pipeDiagnostics.test.ts) without losing unknown, any or generic callers.
import {
  SideEffect,
  filter,
  ifElse,
  isSideEffect,
  matchSideEffect,
  pipe,
  pipeAsyncSideEffect,
  runPipeResult,
} from '../../index';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;
type User = { name: string };
type Failure = { code: 'NOT_FOUND' };

declare const settled: User | SideEffect<Failure>;
declare const pending: Promise<User | SideEffect<Failure>>;
declare const pendingValue: Promise<User>;
declare const maybePending: Promise<User | SideEffect<Failure>> | User;
declare const pendingAny: Promise<any>;
declare const untyped: any;
declare const opaque: unknown;
declare const positive: (n: number) => Promise<number | SideEffect<'NOT_POSITIVE'>>;

export const fromPipeline = runPipeResult(pipeAsyncSideEffect(1, positive, (n) => n.toFixed()));
export type FromPipeline = Expect<Equal<typeof fromPipeline, Promise<string | 'NOT_POSITIVE'>>>;
export const fromPending = runPipeResult(pending);
export type FromPending = Expect<Equal<typeof fromPending, Promise<User | Failure>>>;
export const fromPendingValue = runPipeResult(pendingValue);
export type FromPendingValue = Expect<Equal<typeof fromPendingValue, Promise<User>>>;
export const fromMaybePending = runPipeResult(maybePending);
export type FromMaybePending = Expect<Equal<typeof fromMaybePending, Promise<User | Failure> | User>>;
export const fromPendingAny = runPipeResult(pendingAny);
export type FromPendingAny = Expect<Equal<typeof fromPendingAny, Promise<any>>>;
export const fromAsyncEffect = runPipeResult(null! as Promise<User | SideEffect<Promise<Failure>>>);
export type FromAsyncEffect = Expect<Equal<typeof fromAsyncEffect, Promise<User | Failure>>>;
export const fromNested = runPipeResult(null! as PromiseLike<PromiseLike<User | SideEffect<Failure>>>);
export type FromNested = Expect<Equal<typeof fromNested, Promise<User | Failure>>>;
export const explicitPending = runPipeResult<User, Failure>(pending);
export type ExplicitPending = Expect<Equal<typeof explicitPending, Promise<User | Failure>>>;
export const syncAsyncEffect = runPipeResult(SideEffect.of(async () => 'x'));
export type SyncAsyncEffect = Expect<Equal<typeof syncAsyncEffect, Promise<string>>>;
export const fromUnknown = runPipeResult(opaque);
export type FromUnknown = Expect<Equal<typeof fromUnknown, unknown>>;

// Generic callers.
export function toResult<T, E>(result: T | SideEffect<E>): T | E {
  return isSideEffect(result) ? result.effect() : result;
}
export function explicitResult<T, E>(result: T | SideEffect<E>): T | E {
  return runPipeResult<T, E>(result);
}
export function inferredResult<T>(result: T) {
  return runPipeResult(result);
}
export function matched<T, E>(result: T | SideEffect<E>) {
  return matchSideEffect(result, { value: (value) => value, effect: (effect) => effect.effect() });
}
export function explicitMatched<T, E>(result: T | SideEffect<E>): T | E {
  return matchSideEffect<T, T, E, E>(result, { value: (value) => value, effect: (effect) => effect.effect() });
}
export const guards: Array<(value: unknown) => value is SideEffect<any>> = [isSideEffect];

// Narrowing and callbacks.
if (isSideEffect(settled)) settled.effect().code;
else settled.name;
if (isSideEffect(opaque)) opaque.effect();
if (isSideEffect(untyped)) untyped.effect();
if (isSideEffect(pendingValue) || isSideEffect(pendingAny) || isSideEffect(null)) throw new Error();
export const effects = pipe([settled], filter(isSideEffect));
export const branched = pipe(settled, ifElse(isSideEffect, () => 0, () => 1));
export type Branched = Expect<Equal<typeof branched, number>>;

export const matchedSettled = matchSideEffect(settled, {
  value: (user) => user.name,
  effect: (effect) => effect.effect().code,
});
export type MatchedSettled = Expect<Equal<typeof matchedSettled, string>>;
export const matchedValue = matchSideEffect(pendingValue, {
  value: (promise) => promise.then((user) => user.name),
  effect: () => null,
});
export type MatchedValue = Expect<Equal<typeof matchedValue, Promise<string> | null>>;
export const matchedUnknown = matchSideEffect(opaque, { value: () => 1, effect: () => 'x' });
export type MatchedUnknown = Expect<Equal<typeof matchedUnknown, number | string>>;
