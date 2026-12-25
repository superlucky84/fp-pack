import {
  SideEffect, assoc, complement, cond, curry, curryN, equals, every, evolve, filter, flattenDeep, from, guard, ifElse, isEmpty, isNil, isSideEffect, map, matchSideEffect, merge, mergeDeep, omit, path,
  pathOr, assocPath, pick, pipe, pipeAsync, pipeAsyncSideEffect, pipeAsyncSideEffectStrict, pipeAsyncStrict,
  pipeSideEffect, pipeSideEffectStrict, pipeStrict, pipeWithDeps, runPipeResult, some, takeWhile, tap, unless, when,
} from '../../index';
import { filter as streamFilter, flattenDeep as streamFlattenDeep, map as streamMap, toArray, zip } from '../../stream/index';

// A library that exports these must build with `declaration: true`. TypeScript then writes the
// inferred types into a file, and every type in them needs a name that `fp-pack` exports
// (DECL-01). Only an installed package shows this error, so scripts/check-packed-pipe.mjs
// compiles this file against one and compares the written types with these.
type HasId = { id: number };
type No = SideEffect<'NO'>;

export const value = <T extends HasId>(x: T) => pipe(x, (v) => v);
export const property = <T extends HasId>(x: T) => pipe(x, (v) => v.id);
export const twoSteps = <T extends HasId>(x: T) => pipe(x, (v) => v, (v) => [v]);
export const givenStep = <T extends HasId>(x: T, step: (t: T) => T) => pipe(x, step);
export const functionFirst = <T extends HasId>(step: (t: T) => T) => pipe(step, (v) => v);
export const noStep = <T,>(x: T) => pipe(x);
export const fromValue = <T,>(x: T) => pipe(from(x), (v) => v);
export const handled = <T,>(x: T, step: (t: T) => T | No) => pipe(x, step, (v) => (isSideEffect(v) ? null : v));

export const asyncValue = <T extends HasId>(x: T) => pipeAsync(x, (v) => v);
export const asyncStep = <T extends HasId>(x: T, load: (t: T) => Promise<T>) => pipeAsync(x, load, (v) => v);
export const asyncFunctionFirst = <T extends HasId>(load: (t: T) => Promise<T>) => pipeAsync(load, (v) => [v]);

export const effectValue = <T extends HasId>(x: T) => pipeSideEffect(x, (v) => v);
export const effectStep = <T extends HasId>(x: T, step: (t: T) => T | No) => pipeSideEffect(x, step, (v) => v.id);
export const effectSaved = <T extends HasId, E>(step: (t: T) => T | SideEffect<E>) => pipeSideEffect(step, (v) => v);
export const effectAnyStep = <F extends (x: string) => unknown>(step: F) => pipeSideEffect(step, (v) => [v]);
export const effectFrom = <T,>(x: T) => pipeSideEffect(from(x), (v) => [v]);

export const asyncEffectValue = <T extends HasId>(x: T) => pipeAsyncSideEffect(x, (v) => v);
export const asyncEffectStep = <T extends HasId>(x: T, load: (t: T) => Promise<T | No>) =>
  pipeAsyncSideEffect(x, load, (v) => v);
export const asyncEffectSaved = <T extends HasId>(load: (t: T) => Promise<T | No>) => pipeAsyncSideEffect(load, (v) => v);
export const asyncEffectAnyStep = <F extends (x: string) => unknown>(step: F) => pipeAsyncSideEffect(step, (v) => [v]);

export const strict = <T extends HasId>(x: T) => pipeStrict(x, (v) => v);
export const asyncStrict = <T extends HasId>(x: T) => pipeAsyncStrict(x, (v) => v);
export const effectStrict = <T extends HasId>(x: T) => pipeSideEffectStrict(x, (v) => v);
export const asyncEffectStrict = <T extends HasId>(x: T) => pipeAsyncSideEffectStrict(x, (v) => v);

export const deps = <T extends HasId>(x: T) => pipeWithDeps(pipe)(x, (v) => v, (v, d: { by: number }) => v.id * d.by);
export const depsAsync = <T extends HasId>(x: T) => pipeWithDeps(pipeAsync)(x, (v) => v);
export const depsEffect = <T extends HasId>(x: T, step: (t: T) => T | No) => pipeWithDeps(pipeSideEffect)(x, step, (v) => v);
export const depsEffectSaved = <T extends HasId>(step: (t: T) => T | No) => pipeWithDeps(pipeSideEffect)(step, (v) => v);
export const depsAsyncEffectSaved = <T extends HasId>(load: (t: T) => Promise<T | No>) =>
  pipeWithDeps(pipeAsyncSideEffect)(load, (v) => v);

export const result = <T extends HasId>(x: T) => runPipeResult(pipeSideEffect(x, (v) => v));
export const resultOf = <T,>(x: T) => runPipeResult(x);
export const resultOfEffect = <T, E>(x: T | SideEffect<E>) => runPipeResult(x);
export const resultOfPromise = <T extends HasId>(x: T, load: (t: T) => Promise<T | No>) => runPipeResult(load(x));
export const matched = <T, E>(x: T | SideEffect<E>) => matchSideEffect(x, { value: (v) => [v], effect: (e) => e });

export const merged = <T extends HasId>(x: T) => merge(x, { a: 1 });
export const mergedBoth = <A extends object, B extends object>(a: A, b: B) => merge(a, b);
export const mergedDeep = <T extends HasId>(x: T) => mergeDeep(x, { a: { b: 1 } });
export const mergedDeepBoth = <A extends object, B extends object>(a: A, b: B) => mergeDeep(a, b);
export const mergedInPipe = <T extends HasId>(x: T) => pipe(x, merge({ a: 1 }));
export const mergedDeepInPipe = <T extends HasId>(x: T) => pipe(x, mergeDeep({ a: { b: 1 } }));
export const mergedDeepTwiceInPipe = <T extends HasId>(x: T) =>
  pipe(x, mergeDeep({ a: { b: 1 } }), mergeDeep({ c: { d: 1 } }));
export const mergedTwice = <T extends HasId>(x: T) => mergeDeep(mergeDeep(x, { a: { b: 1 } }), { c: 1 });
export const pathOf = <T extends { a: { b: number } }>(x: T) => path(['a', 'b'], x);
export const pathOrOf = <T extends { a: { b: number } }>(x: T) => pathOr(0, ['a', 'b'], x);
export const assocPathOf = <T extends { a: { b: number } }>(x: T) => assocPath(['a', 'b'], 1, x);
export const pathBy = <P extends readonly string[]>(keys: P) => path(keys);
export const assocPathBy = <P extends readonly string[], T>(keys: P, x: T) => assocPath(keys, 1, x);
export const assocOf = <T extends HasId>(x: T) => assoc('a', 1, x);
export const picked = <T extends HasId>(x: T) => pick(['id'], x);
export const omitted = <T extends HasId>(x: T) => omit(['id'], x);

export const mapped = <T extends HasId>(f: (t: T) => T) => map(f);
export const curried = <T extends HasId>(f: (a: T, b: number) => T) => curry(f);
export const curriedAny = <F extends (a: number, b: string) => unknown>(f: F) => curry(f);
export const curriedSix = <T,>(f: (a: T, b: 1, c: 2, d: 3, e: 4, g: 5) => T) => curry(f);
export const curriedN = <T extends HasId>(f: (a: T, b: number) => T) => curryN(2, f);
export const conditional = <T extends HasId>(test: (a: T) => boolean) => ifElse(test, (v: T) => v.id, () => null);
export const whenOf = <T extends HasId>(test: (a: T) => boolean) => when(test, (v: T) => v);
export const present = <T extends HasId>(x: T | null) => pipeSideEffect(x, when(isNil, () => SideEffect.of(() => 'NO' as const)), (v) => [v]);
export const idOrNull = <T extends HasId>(x: T | null) => pipe(x, unless(isNil, (v) => v.id));
// Written types must not repeat themselves at every step: scripts/check-packed-pipe.mjs allows these 6,000 characters.
export const severalDefaults = <T extends HasId>(x: T | null, d: T) =>
  pipe(x, when(isNil, () => d), when(isNil, () => 0), when(isNil, () => d), when(isNil, () => 0), when(isNil, () => d), when(isNil, () => 0), when(isNil, () => d), when(isNil, () => 0));
export const severalKept = <T extends HasId>(x: T | null) => pipe(x, unless(isNil, (v) => v), unless(isNil, (v) => v), unless(isNil, (v) => v), unless(isNil, (v) => v), unless(isNil, (v) => v.id));
export const severalEither = <T extends HasId>(x: T | null) =>
  pipe(x, ifElse(isNil, () => null, (v) => v), ifElse(isNil, () => null, (v) => v), ifElse(isNil, () => null, (v) => v), ifElse(isNil, () => null, (v) => v), ifElse(isNil, () => null, (v) => v), ifElse(isNil, () => null, (v) => v));
const stop = () => SideEffect.of(() => 'NO' as const);
export const severalExits = <T extends HasId>(x: T | null) => pipeSideEffect(x, when(isNil, stop), when(isNil, stop), when(isNil, stop), when(isNil, stop), when(isNil, stop), (v) => v);
export const severalAsyncExits = <T extends HasId>(x: T | null) => pipeAsyncSideEffect(x, when(isNil, stop), when(isNil, stop), when(isNil, stop), when(isNil, stop), when(isNil, stop), (v) => v);
export const whenSome = <T extends HasId>(xs: T[]) => pipe(xs, when(some((v) => v.id > 1), map((v) => v.id)));
export const severalSome = <T extends HasId>(xs: T[]) => pipe(xs, when(some((v) => v.id > 1), filter((v) => v.id > 1)), unless(every((v) => v.id > 1), filter((v) => v.id > 1)), when(some((v) => v.id > 2), filter((v) => v.id > 2)), unless(every((v) => v.id > 2), filter((v) => v.id > 2)));
export const eitherAll = <T extends HasId>(xs: T[][]) => xs.map(ifElse(every((v) => v.id > 1), (v) => v, () => null));
export const whenPassed = <T,>(xs: T[], test: (a: T) => boolean) => pipe(xs, unless(some(test), () => null));
export const guardOf = <T extends HasId>(x: T | null, d: T) => guard(complement(isNil), d, x);
export const guardAll = <T extends HasId>(xs: (T | null)[], d: T) => xs.map(guard(complement(isNil), d));
export const severalGuards = <T extends HasId>(x: T | null, d: T) => guard(notNil, d, guard(notNil, d, guard(notNil, d, guard(notNil, d, guard(notNil, d, x)))));
export const condOf = <T extends HasId>(x: T | null) => pipe(x, cond([[isNil, () => null], [(v) => v.id > 1, (v) => [v]], [() => true, (v) => v.id]]), (v) => v);
export const condPipe = <T extends HasId>(x: T | null) =>
  pipe(x, cond([[isNil, () => 0], [() => true, (v) => pipe(v, (w) => w, (w) => [w])]]), (v) => [v]);
export const condSaved = <T extends HasId>(test: (a: T) => boolean) => cond([[test, (v) => v], [() => true, () => null]]);
export const severalConds = <T extends HasId>(x: T | null) => pipe(x, cond([[isNil, () => null], [() => true, (v) => v]]), cond([[isNil, () => null], [() => true, (v) => v]]), cond([[isNil, () => null], [() => true, (v) => v]]), cond([[isNil, () => null], [() => true, (v) => v]]));
export const tapped = <T extends HasId>(f: (a: T) => void) => tap(f);
export const streamed = <T extends HasId>(xs: Iterable<T>) => pipe(xs, streamMap((v: T) => v.id), toArray);
export const streamFiltered = <T extends HasId>(xs: AsyncIterable<T>) => streamFilter((v: T) => v.id > 1, xs);
export const flat = <T,>(xs: T[]) => flattenDeep(xs);
export const streamFlat = <T,>(xs: Iterable<T>) => streamFlattenDeep(xs);
export const zipped = <T, A extends Iterable<T>, B extends Iterable<T>>(a: A, b: B) => zip(a, b);

// Without a type parameter of its own: helpers saved with their first argument, and the pipes themselves.
export const withDefaults = mergeDeep({ retry: { times: 3 } });
export const withName = merge({ name: 'fp-pack' });
export const someStep = when(some((v: HasId) => v.id > 1), map((v) => v.id));
export const orAnonymous = when(isNil, () => 'anon');
export const orNo = when(isEmpty, () => SideEffect.of(() => 'NO' as const));
export const isOne = equals(1);
export const guardedName = guard(complement(isNil), 'anon');
export const guardedStep = guard(complement(isNil))('anon');
export const guardedText = guard((v: unknown): v is string => typeof v === 'string', 'anon');
export const kindOf = cond([[(v: unknown) => v === null, () => 'none' as const], [(v) => typeof v === 'string', (v) => v.length], [() => true, (v) => [v]]]);
export const itemOf = cond([[isNil, () => 'none' as const], [() => true, (v) => [v]]]);
export const sizeOf = cond([[(v: string | null) => v === null, () => 0], [() => true, (v) => v.length]]);
export const trimmed = <T extends string>(x: T | null) => pipe(x, unless(isNil, (v) => v.trim()), (v) => v);
export const compact = <T,>(xs: T[]) => pipe(xs, filter(complement(isNil)));
export const neverNil = <T extends HasId>(x: T) => pipeSideEffect(x, when(isNil, () => SideEffect.of(() => 'NO' as const)), (v) => v.id);
export const hasNick = evolve({ nick: complement(isNil) });
export const notNil = complement(isNil);
export const notOne = complement((v: 1 | 2 | null) => v === 1);
export const isSet = complement((v?: string): v is undefined => v === undefined);
export const noTexts = complement((v: string | number | null): v is string => typeof v === 'string');
export const streamNoTexts = streamFilter(noTexts);
export const streamCompact = <T extends HasId>(xs: Iterable<T | null>) => pipe(xs, streamFilter(complement(isNil)), toArray);
export const noTextsOf = (xs: (string | number)[]) => filter(noTexts, xs);
export const takeNoTexts = takeWhile(noTexts);
export const leadingNumbers = (xs: (string | number)[]) => takeWhile(noTexts, xs);
export const leading = <T,>(xs: (T | null)[]) => takeWhile(complement(isNil), xs);
export const idIfNotNil = <T extends HasId>(x: T | null) => pipe(x, when(notNil, (v) => v.id), (v) => v);
export const unlessNotNil = <T extends HasId>(x: T | null) => pipe(x, unless(notNil, () => 'none' as const), (v) => v);
export const onlyList = <T extends HasId>(x: T | string[]) => unless((v: unknown): v is unknown[] => Array.isArray(v), () => null, x);
export const readName = path(['user', 'profile', 'names', 0, 'first']);
export const setName = assocPath(['user', 'profile', 'names', 0, 'first'], 'fp-pack');
export const sixNumbers = curry((a: number, b: number, c: number, d: number, e: number, f: number) => a + b + c + d + e + f);
export const runAsyncEffect = pipeAsyncSideEffect;
export const effectPipes = { pipeSideEffect, pipeAsyncSideEffect };
export const tools = { pipe, pipeAsync, pipeWithDeps, merge, mergeDeep, path };

export class Repository<T extends HasId> {
  read = (x: T) => pipe(x, (v) => v);
  write(x: T) {
    return pipeAsyncSideEffect(x, (v) => v);
  }
}
