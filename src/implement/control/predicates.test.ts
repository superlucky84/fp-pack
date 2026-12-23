import { describe, expect, it } from 'vitest';
import {
  complement,
  equals,
  guard,
  hasPath,
  ifElse,
  isEmpty,
  isNil,
  isSideEffect,
  isType,
  pipe,
  pipeAsyncSideEffect,
  pipeSideEffect,
  runPipeResult,
  SideEffect,
  unless,
  when,
} from '../../index';

type Post = { id: string; title: string };
const post: Post = { id: '1', title: 'Hello' };
const find = (id: string): Post | null => (id === '1' ? post : null);
const notFound = () => SideEffect.of(() => 404);

describe('predicates in the control helpers', () => {
  it.each([
    ['1', 'Hello'],
    ['2', 404],
  ])('stops at a missing value: %s', async (id, expected) => {
    const later: unknown[] = [];
    const title = (value: Post) => {
      later.push(value);
      return value.title;
    };
    expect(runPipeResult(pipeSideEffect(find(id), when(isNil, notFound), title))).toBe(expected);
    expect(await runPipeResult(pipeAsyncSideEffect(id, async (key) => find(key), when(isNil, notFound), title))).toBe(expected);
    expect(later).toEqual(expected === 404 ? [] : [post, post]);
  });

  it('fills in a default value and leaves others alone', () => {
    const name = (value: string | null | undefined) => pipe(value, when(isNil, () => 'anon'));
    expect([name(null), name(undefined), name(''), name('Kim')]).toEqual(['anon', 'anon', '', 'Kim']);
  });

  it('runs the callback of unless and ifElse only with the value that the type names', () => {
    const viaUnless = (value: Post | null) => pipe(value, unless(isNil, (v) => v.title));
    const viaIfElse = (value: Post | null) => pipe(value, ifElse(isNil, () => 'none', (v) => v.title));
    expect([viaUnless(post), viaUnless(null)]).toEqual(['Hello', null]);
    expect([viaIfElse(post), viaIfElse(null)]).toEqual(['Hello', 'none']);
  });

  it('stops with every other predicate', () => {
    const stops = (result: unknown) => isSideEffect(result);
    expect(stops(pipeSideEffect([] as Post[], when(isEmpty, notFound), (v) => v.length))).toBe(true);
    expect(stops(pipeSideEffect([post], when(isEmpty, notFound), (v) => v.length))).toBe(false);
    expect(stops(pipeSideEffect(post, when(isType('object'), notFound), (v) => v.id))).toBe(true);
    expect(stops(pipeSideEffect(post, when(hasPath(['missing']), notFound), (v) => v.id))).toBe(false);
    expect(stops(pipeSideEffect(post, when(equals({ ...post }), notFound), (v) => v.id))).toBe(true);
  });

  it('keeps the value that a wide type guard accepts', () => {
    const toList = (value: string | string[]) => unless(Array.isArray, (v) => [v], value);
    expect([toList('a'), toList(['a', 'b'])]).toEqual([['a'], ['a', 'b']]);
  });

  it('gives the default of guard, saved or with a value', () => {
    const named = guard(complement(isNil), 'anon');
    expect(guard(complement(isNil))('anon')(null as string | null)).toBe('anon');
    expect([named(null), named('Kim'), guard(complement(isNil), 'anon', null as string | null)]).toEqual(['anon', 'Kim', 'anon']);
    expect(pipe([] as Post[], guard(complement(isEmpty), [post]))).toEqual([post]);
  });
});
