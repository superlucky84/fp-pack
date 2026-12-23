import SideEffect from './sideEffect';
import pipe from './pipe';
import pipeHint from './pipeHint';
import pipeSideEffect from './pipeSideEffect';
import pipeSideEffectStrict from './pipeSideEffectStrict';
import pipeAsync from '../async/pipeAsync';
import pipeAsyncSideEffect from '../async/pipeAsyncSideEffect';
import pipeAsyncSideEffectStrict from '../async/pipeAsyncSideEffectStrict';
import reduce from '../array/reduce';
import groupBy from '../array/groupBy';
import sortBy from '../array/sortBy';
import uniqBy from '../array/uniqBy';
import zip from '../array/zip';
import flatMap from '../array/flatMap';
import find from '../array/find';
import map from '../array/map';
import filter from '../array/filter';
import some from '../array/some';
import every from '../array/every';
import type { AnySideEffect, EffectOf, PassedOn } from './savedPipeline';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2)
  ? true
  : false;
type Expect<T extends true> = T;
type Extends<A, B> = A extends B ? true : false;
type EffectUnion<T> = [Extract<T, SideEffect<any>>] extends [never]
  ? never
  : Extract<T, SideEffect<any>> extends SideEffect<infer E>
    ? E
    : never;
type ValueUnion<T> = Exclude<T, SideEffect<any>>;

type User = {
  id: number;
  score: number;
  active: boolean;
  tags: string[];
};

type MixedValue = string | number | null;

const isString = (value: MixedValue): value is string => typeof value === 'string';
const isStringUnknown = (value: unknown): value is string => typeof value === 'string';

const sortByScore = sortBy((user: User) => user.score);
const uniqById = uniqBy((user: User) => user.id);
const listTags = flatMap((user: User) => user.tags);
const sumTagLengths = reduce((acc: number, tag: string) => acc + tag.length, 0);

export const pipeArrayTagScore = pipe(
  sortByScore,
  uniqById,
  listTags,
  sumTagLengths
);

type PipeArrayTagScoreExpected = (input: readonly User[]) => number;
export type PipeArrayTagScoreIsStrict = Expect<Equal<typeof pipeArrayTagScore, PipeArrayTagScoreExpected>>;

const groupByActive = groupBy((user: User) => (user.active ? 'active' : 'inactive'));
const findHighScore = find((user: User) => user.score > 80);

export const pipeArrayFindActive = pipe(
  groupByActive,
  (groups) => groups.active ?? [],
  findHighScore,
  (user) => (user ? user.id : undefined)
);

type PipeArrayFindActiveExpected = (input: readonly User[]) => number | undefined;
export type PipeArrayFindActiveIsStrict = Expect<Equal<typeof pipeArrayFindActive, PipeArrayFindActiveExpected>>;

export const pipeArrayZipSome = pipe(
  pipeHint<number[], Array<[number, number]>>(zip([10, 20, 30])),
  some((pair: [number, number]) => pair[0] > pair[1])
);

type PipeArrayZipSomeExpected = (input: number[]) => boolean;
export type PipeArrayZipSomeIsStrict = Expect<Equal<typeof pipeArrayZipSome, PipeArrayZipSomeExpected>>;

export const pipeArrayEveryUnique = pipe(
  uniqBy((value: number) => value),
  every((value: number) => value > 0)
);

type PipeArrayEveryUniqueExpected = (input: readonly number[]) => boolean;
export type PipeArrayEveryUniqueIsStrict = Expect<Equal<typeof pipeArrayEveryUnique, PipeArrayEveryUniqueExpected>>;

export const pipeArrayFilterStrings = pipe(
  filter(isString),
  map((value: string) => value.toUpperCase())
);

type PipeArrayFilterStringsExpected = (input: readonly MixedValue[]) => string[];
export type PipeArrayFilterStringsIsStrict = Expect<
  Equal<typeof pipeArrayFilterStrings, PipeArrayFilterStringsExpected>
>;

export const pipeArrayFilterUnknownStrings = pipe(
  filter(isStringUnknown),
  map((value: string) => value.toUpperCase())
);

type PipeArrayFilterUnknownStringsExpected = (input: readonly unknown[]) => string[];
export type PipeArrayFilterUnknownStringsIsStrict = Expect<
  Equal<typeof pipeArrayFilterUnknownStrings, PipeArrayFilterUnknownStringsExpected>
>;

export const arrayEveryString = every(isString);

type ArrayEveryStringExpected = (input: readonly MixedValue[]) => input is readonly string[];
export type ArrayEveryStringIsStrict = Expect<
  Equal<typeof arrayEveryString, ArrayEveryStringExpected>
>;

export const arrayEveryUnknownString = every(isStringUnknown);

type ArrayEveryUnknownStringExpected = (input: readonly unknown[]) => input is readonly string[];
export type ArrayEveryUnknownStringIsStrict = Expect<
  Equal<typeof arrayEveryUnknownString, ArrayEveryUnknownStringExpected>
>;

export const arraySomeString = some(isString);

type ArraySomeStringExpected = (input: readonly MixedValue[]) => boolean;
export type ArraySomeStringIsStrict = Expect<
  Equal<typeof arraySomeString, ArraySomeStringExpected>
>;

const findActive = find((user: User) => user.active);

export const pipeSideEffectArray = pipeSideEffect(
  sortByScore,
  findActive,
  (user: User | undefined) => (user ? user : SideEffect.of(() => 'NOT_FOUND' as const))
);

type PipeSideEffectArrayExpectedLegacy = (input: User[] | SideEffect<any>) => User | SideEffect<any>;
type PipeSideEffectArrayExpected = <S extends AnySideEffect = never>(input: readonly User[] | PassedOn<S>) => User | SideEffect<"NOT_FOUND" | EffectOf<S>>;
export type PipeSideEffectArrayIsStrict = Expect<Equal<typeof pipeSideEffectArray, PipeSideEffectArrayExpected>>;
export type PipeSideEffectArrayExpectedLegacyCompatible = Expect<Extends<typeof pipeSideEffectArray, PipeSideEffectArrayExpectedLegacy>>;

export const pipeSideEffectStrictArray = pipeSideEffectStrict(
  pipeHint<number[], Array<[number, number]>>(zip([1, 2, 3])),
  (pairs: Array<[number, number]>) => (every((pair: [number, number]) => pair[0] >= pair[1], pairs)
    ? pairs
    : SideEffect.of(() => 'NOT_ORDERED' as const)),
  (pairs: Array<[number, number]>) => pairs.length
);

export const pipeSideEffectStrictArrayResult = pipeSideEffectStrictArray([3, 2, 1]);

type PipeSideEffectStrictArrayResultExpected = number | SideEffect<'NOT_ORDERED'>;
export type PipeSideEffectStrictArrayResultIsStrict = Expect<
  Equal<typeof pipeSideEffectStrictArrayResult, PipeSideEffectStrictArrayResultExpected>
>;

type PipeSideEffectStrictArrayEffects = EffectUnion<typeof pipeSideEffectStrictArrayResult>;
export type PipeSideEffectStrictArrayEffectsIsStrict = Expect<Equal<PipeSideEffectStrictArrayEffects, 'NOT_ORDERED'>>;

type PipeSideEffectStrictArrayValue = ValueUnion<typeof pipeSideEffectStrictArrayResult>;
export type PipeSideEffectStrictArrayValueIsStrict = Expect<Equal<PipeSideEffectStrictArrayValue, number>>;

export const pipeAsyncArray = pipeAsync(
  flatMap((value: number) => [value, value * 2]),
  reduce((acc: number, value: number) => acc + value, 0),
  async (total) => `${total}`
);

type PipeAsyncArrayExpected = (input: readonly number[]) => Promise<string>;
export type PipeAsyncArrayIsStrict = Expect<Equal<typeof pipeAsyncArray, PipeAsyncArrayExpected>>;

export const pipeAsyncSideEffectArray = pipeAsyncSideEffect(
  uniqBy((value: number) => value) as (values: number[]) => number[],
  some((value: number) => value > 5) as (values: number[]) => boolean,
  async (hasLarge) => (hasLarge ? Boolean(hasLarge) : SideEffect.of(() => 'NO_LARGE' as const))
);

type PipeAsyncSideEffectArrayExpectedLegacy = (input: number[] | SideEffect<any>) => Promise<boolean | SideEffect<any>>;
type PipeAsyncSideEffectArrayExpected = <S extends AnySideEffect = never>(input: number[] | PassedOn<S>) => Promise<boolean | SideEffect<"NO_LARGE" | EffectOf<S>>>;
export type PipeAsyncSideEffectArrayIsStrict = Expect<
  Equal<typeof pipeAsyncSideEffectArray, PipeAsyncSideEffectArrayExpected>
>;
export type PipeAsyncSideEffectArrayExpectedLegacyCompatible = Expect<Extends<typeof pipeAsyncSideEffectArray, PipeAsyncSideEffectArrayExpectedLegacy>>;

export const pipeAsyncSideEffectStrictArray = pipeAsyncSideEffectStrict(
  groupBy((user: User) => (user.active ? 'active' : 'inactive')),
  async (groups: Record<string, User[]>) =>
    groups.active && groups.active.length > 0 ? groups : SideEffect.of(() => 'NO_ACTIVE' as const),
  (groups: Record<string, User[]>) => Object.keys(groups)
);

export const pipeAsyncSideEffectStrictArrayResult = pipeAsyncSideEffectStrictArray([] as User[]);

type PipeAsyncSideEffectStrictArrayResultExpected = Promise<string[] | SideEffect<'NO_ACTIVE'>>;
export type PipeAsyncSideEffectStrictArrayResultIsStrict = Expect<
  Equal<typeof pipeAsyncSideEffectStrictArrayResult, PipeAsyncSideEffectStrictArrayResultExpected>
>;

type PipeAsyncSideEffectStrictArrayResolved = Awaited<typeof pipeAsyncSideEffectStrictArrayResult>;
type PipeAsyncSideEffectStrictArrayEffects = EffectUnion<PipeAsyncSideEffectStrictArrayResolved>;
export type PipeAsyncSideEffectStrictArrayEffectsIsStrict = Expect<
  Equal<PipeAsyncSideEffectStrictArrayEffects, 'NO_ACTIVE'>
>;

type PipeAsyncSideEffectStrictArrayValue = ValueUnion<PipeAsyncSideEffectStrictArrayResolved>;
export type PipeAsyncSideEffectStrictArrayValueIsStrict = Expect<
  Equal<PipeAsyncSideEffectStrictArrayValue, string[]>
>;
