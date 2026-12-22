import type { PipeError } from './pipeCheck';

/**
 * SideEffect - side effect container (never auto-executed)
 */
export class SideEffect<T = unknown> {
  readonly effect: () => T;
  readonly label?: string;

  constructor(effect: () => T, label?: string) {
    this.effect = effect;
    this.label = label;
  }

  static of<T>(effect: () => T, label?: string): SideEffect<T> {
    return new SideEffect(effect, label);
  }
}

export type MatchHandlers<T, RValue, REffect, E = unknown> = {
  value: (value: T) => RValue;
  effect: (sideEffect: SideEffect<E>) => REffect;
};

type EffectValue<T> = T extends SideEffect<infer E> ? (0 extends 1 & E ? unknown : E) : never;

/**
 * Rejects the Promise of an async pipeline whose SideEffect is still inside.
 *
 * V is what the argument resolves to when it is a Promise and `unknown` otherwise, also for
 * a generic `T | SideEffect<E>`, which must stay accepted. The PromiseLike in AwaitFirst is
 * the place where TypeScript infers V. `Accepts` keeps a type predicate valid.
 */
type Settled<V, Reason extends string, Accepts = never> = 0 extends 1 & V
  ? unknown
  : [Extract<V, SideEffect<any>>] extends [never]
    ? unknown
    : AwaitFirst<V, Reason> | Accepts;
type AwaitFirst<V, Reason extends string> = PromiseLike<V> & PipeError<Reason, PromiseLike<V>, V>;

/** Await an async pipeline first: a Promise is a value here, because a sync pipeline can return one. */
export function matchSideEffect<Input, RValue, REffect, V = unknown>(
  result: Input & Settled<V, 'Await the pipeline before matchSideEffect'>,
  handlers: MatchHandlers<Exclude<Input, SideEffect<any>>, RValue, REffect, EffectValue<Input>>
): RValue | REffect;
export function matchSideEffect<T, RValue, REffect = unknown, E = unknown, V = unknown>(
  result: (T | SideEffect<E>) & Settled<V, 'Await the pipeline before matchSideEffect'>,
  handlers: MatchHandlers<T, RValue, REffect, E>
): RValue | REffect;
export function matchSideEffect(result: unknown, handlers: MatchHandlers<any, unknown, unknown, any>): unknown {
  return result instanceof SideEffect ? handlers.effect(result) : handlers.value(result);
}

type EffectResult<T> = T extends SideEffect<infer R> ? R : T;
type RunResult<T> = T extends SideEffect<infer R>
  ? R
  : T extends PromiseLike<infer V>
    ? Promise<Awaited<EffectResult<V>>>
    : T;

const isPromiseLike = (value: unknown): value is PromiseLike<unknown> =>
  (typeof value === 'object' || typeof value === 'function') &&
  value !== null &&
  typeof (value as PromiseLike<unknown>).then === 'function';

/**
 * Runs the SideEffect of a finished pipeline, or returns its value. For the Promise of an
 * async pipeline it returns a Promise of the same.
 */
export function runPipeResult<_T, R>(result: SideEffect<R>): R;
export function runPipeResult<T>(result: T): RunResult<T>;
export function runPipeResult<T, R = any>(result: PromiseLike<T | SideEffect<R>>): Promise<Awaited<T | R>>;
export function runPipeResult<T, R = any>(result: T | SideEffect<R>): T | R;
export function runPipeResult(result: unknown): unknown {
  if (result instanceof SideEffect) {
    return result.effect();
  }
  return isPromiseLike(result) ? Promise.resolve(result).then((value) => runPipeResult(value)) : result;
}

/** Await an async pipeline first: a Promise is never a SideEffect. */
export function isSideEffect<V>(
  value: Settled<V, 'Await the pipeline before isSideEffect', SideEffect<any>>
): value is SideEffect<any> {
  return value instanceof SideEffect;
}

export default SideEffect;
