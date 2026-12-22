import { describe, it, expect, vi } from 'vitest';
import SideEffect, { isSideEffect, matchSideEffect, runPipeResult } from './sideEffect';
import pipeSideEffect from './pipeSideEffect';
import pipeAsyncSideEffect from '../async/pipeAsyncSideEffect';

describe('SideEffect', () => {
  it('does not execute effect automatically', () => {
    const effect = vi.fn(() => 'done');
    const sideEffect = SideEffect.of(effect);

    expect(effect).not.toHaveBeenCalled();
    expect(sideEffect).toBeInstanceOf(SideEffect);
  });

  it('stores an optional label', () => {
    const effect = () => 'ok';
    const sideEffect = SideEffect.of(effect, 'TEST_LABEL');

    expect(sideEffect.label).toBe('TEST_LABEL');
  });

  it('matchSideEffect routes values', () => {
    const effect = new SideEffect(() => 'run');
    const valueResult = matchSideEffect(3, {
      value: (v) => v + 1,
      effect: () => 0,
    });
    const effectResult = matchSideEffect(effect, {
      value: () => 0,
      effect: (s) => s,
    });

    expect(valueResult).toBe(4);
    expect(effectResult).toBe(effect);
  });

  it('runPipeResult executes SideEffect explicitly', () => {
    const effect = vi.fn(() => 'ran');
    const sideEffect = SideEffect.of(effect);

    expect(runPipeResult(sideEffect)).toBe('ran');
    expect(runPipeResult(5)).toBe(5);
    expect(effect).toHaveBeenCalledTimes(1);
  });

  describe('runPipeResult with a Promise', () => {
    const positive = async (n: number) => (n > 0 ? n : SideEffect.of(() => 'NOT_POSITIVE' as const));

    it('runs the effect of an async pipeline that was not awaited', async () => {
      const failed = await runPipeResult(pipeAsyncSideEffect(-1, positive, (n) => n + 1));
      const passed = await runPipeResult(pipeAsyncSideEffect(1, positive, (n) => n + 1));

      expect(failed).toBe('NOT_POSITIVE');
      expect(passed).toBe(2);
    });

    it('gives the same result as awaiting first', async () => {
      expect(runPipeResult(await pipeAsyncSideEffect(-1, positive))).toBe('NOT_POSITIVE');
    });

    it('runs the effect once and awaits an async effect', async () => {
      const effect = vi.fn(async () => 'logged');

      expect(await runPipeResult(Promise.resolve(SideEffect.of(effect)))).toBe('logged');
      expect(effect).toHaveBeenCalledTimes(1);
    });

    it('rejects when the pipeline or the effect fails', async () => {
      const pipeline = Promise.reject(new Error('network'));
      const effect = Promise.resolve(
        SideEffect.of(() => {
          throw new Error('invalid');
        })
      );

      await expect(runPipeResult(pipeline)).rejects.toThrow('network');
      await expect(runPipeResult(effect)).rejects.toThrow('invalid');
    });

    it('accepts any thenable and returns a Promise', async () => {
      const thenable: PromiseLike<SideEffect<string>> = {
        then: (resolve, reject) => Promise.resolve(SideEffect.of(() => 'ran')).then(resolve, reject),
      };
      const result = runPipeResult(thenable);

      expect(result).toBeInstanceOf(Promise);
      expect(await result).toBe('ran');
    });

    it('flattens a thenable that resolves to another one', async () => {
      const inner = Promise.resolve(SideEffect.of(() => 'ran'));
      const nested = { then: (resolve: (value: unknown) => void) => resolve(inner) } as unknown as PromiseLike<typeof inner>;

      expect(await runPipeResult(nested)).toBe('ran');
    });

    it('keeps the value of a sync pipeline that ends with a Promise', async () => {
      expect(await runPipeResult(pipeSideEffect(1, async (n) => n + 1))).toBe(2);
    });

    it('returns values without a then method as they are', () => {
      const value = { then: 'later' };

      expect(runPipeResult(value)).toBe(value);
      expect(runPipeResult(null)).toBe(null);
      expect(runPipeResult(undefined)).toBe(undefined);
    });
  });

  it('matchSideEffect and isSideEffect treat a Promise as a value', async () => {
    const pending = Promise.resolve(1);

    expect(isSideEffect(pending)).toBe(false);
    expect(await matchSideEffect(pending, { value: (p) => p.then((n) => n + 1), effect: () => 0 })).toBe(2);
  });
});
