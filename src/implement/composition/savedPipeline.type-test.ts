import {
  pipe,
  pipeAsync,
  pipeSideEffect,
  pipeAsyncSideEffect,
  pipeWithDeps,
  from,
  SideEffect,
  matchSideEffect,
  runPipeResult
} from '../../index';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

const fail = <const C>(code: C) => SideEffect.of(() => code);

// Exported on purpose: the packed check emits declarations for these, as an application does.
export const parse = pipeSideEffect((n: number) => (n > 0 ? n : fail('LOW')), (n) => n.toFixed());
export const measure = pipeSideEffect((s: string) => (s ? s : fail('EMPTY')), (s) => s.length);
export const plain = pipeSideEffect((n: number) => n + 1, (n) => n.toFixed());
export const parseAsync = pipeAsyncSideEffect(async (n: number) => (n > 0 ? n : fail('LOW')), (n) => n.toFixed());
export const measureAsync = pipeAsyncSideEffect((s: string) => (s ? s : fail('EMPTY')), async (s) => s.length);
export const plainAsync = pipeAsyncSideEffect(async (n: number) => n + 1, (n) => n.toFixed());

// A saved pipeline as a step keeps its failures.
export const nested = pipeSideEffect(1, parse, measure);
export const nestedAsync = pipeAsyncSideEffect(1, parseAsync, measureAsync);
export const nestedMixed = pipeAsyncSideEffect(1, parse, measureAsync, (n) => n + 1);
export const nestedTyped = pipeSideEffect(1, (n: number) => n + 1, parse, (s: string) => s.trim(), measure);
export const nestedInPipe = pipe(1, parse);
export const nestedInPipeAsync = pipeAsync(1, parseAsync);
export const passedOnInPipe = pipe(1, parse, measure);
export type Nested = [
  Expect<Equal<typeof nested, number | SideEffect<'LOW' | 'EMPTY'>>>,
  Expect<Equal<typeof nestedAsync, Promise<number | SideEffect<'LOW' | 'EMPTY'>>>>,
  Expect<Equal<typeof nestedMixed, Promise<number | SideEffect<'LOW' | 'EMPTY'>>>>,
  Expect<Equal<typeof nestedTyped, number | SideEffect<'LOW' | 'EMPTY'>>>,
  Expect<Equal<typeof nestedInPipe, string | SideEffect<'LOW'>>>,
  Expect<Equal<typeof nestedInPipeAsync, Promise<string | SideEffect<'LOW'>>>>,
  Expect<Equal<typeof passedOnInPipe, number | SideEffect<'LOW' | 'EMPTY'>>>
];

// Without failures there is none in the result.
export const nestedPlain = pipeSideEffect(1, plain, (s) => s.length);
export const nestedPlainAsync = pipeAsyncSideEffect(1, plainAsync, (s) => s.length);
export const plainAfterFailure = pipe(1, parse, (r) => r, pipeSideEffect((s: string) => s.length));
export type NestedPlain = [
  Expect<Equal<typeof nestedPlain, number>>,
  Expect<Equal<typeof nestedPlainAsync, Promise<number>>>,
  Expect<Equal<typeof plainAfterFailure, number | SideEffect<'LOW'>>>
];

// Function-first: saved pipelines made of saved pipelines, at any depth.
export const saved = pipeSideEffect(parse, measure);
export const savedDeep = pipeSideEffect(saved, (n) => (n > 9 ? n : fail('SHORT')), plain);
export const savedAsync = pipeAsyncSideEffect(savedDeep, async (s) => s.length);
export const nestedDeep = pipeAsyncSideEffect(1, savedAsync);
export type Saved = [
  Expect<Equal<ReturnType<typeof saved>, number | SideEffect<'LOW' | 'EMPTY'>>>,
  Expect<Equal<ReturnType<typeof savedDeep>, string | SideEffect<'LOW' | 'EMPTY' | 'SHORT'>>>,
  Expect<Equal<ReturnType<typeof savedAsync>, Promise<number | SideEffect<'LOW' | 'EMPTY' | 'SHORT'>>>>,
  Expect<Equal<typeof nestedDeep, Promise<number | SideEffect<'LOW' | 'EMPTY' | 'SHORT'>>>>,
  Expect<Equal<Parameters<typeof savedAsync>, [input: number]>>
];

// ReturnType, Parameters and other ways to use a saved pipeline as a function.
export const mapped = [1, 2].map(parse);
export const chained = Promise.resolve(1).then(parse);
export const chainedAsync = Promise.resolve(1).then(parseAsync);
export const asCallback: (n: number) => string | SideEffect<'LOW'> = parse;
export type AsFunction = [
  Expect<Equal<ReturnType<typeof parse>, string | SideEffect<'LOW'>>>,
  Expect<Equal<ReturnType<typeof plain>, string>>,
  Expect<Equal<ReturnType<typeof parseAsync>, Promise<string | SideEffect<'LOW'>>>>,
  Expect<Equal<ReturnType<typeof plainAsync>, Promise<string>>>,
  Expect<Equal<Parameters<typeof parse>, [input: number]>>,
  Expect<Equal<Parameters<typeof plainAsync>, [input: number]>>,
  Expect<Equal<typeof mapped, (string | SideEffect<'LOW'>)[]>>,
  Expect<Equal<typeof chained, Promise<string | SideEffect<'LOW'>>>>,
  Expect<Equal<typeof chainedAsync, Promise<string | SideEffect<'LOW'>>>>
];

// Handling the failure of a nested pipeline.
export const matched = matchSideEffect(nested, { value: () => 'ok' as const, effect: (e) => runPipeResult(e) });
export const ran = runPipeResult(pipeSideEffect(1, parse));
export type Handled = [
  Expect<Equal<typeof matched, 'ok' | 'LOW' | 'EMPTY'>>,
  Expect<Equal<typeof ran, string>>
];

// A SideEffect given as the input is passed on, with its type.
declare const failed: SideEffect<'OLD'>;
declare const maybeFailed: number | SideEffect<'OLD'>;
declare const twoFailures: number | SideEffect<'OLD'> | SideEffect<{ code: 'NEW' }>;
declare const anything: any;
export const passed = parse(failed);
export const passedMaybe = parse(maybeFailed);
export const passedTwo = parse(twoFailures);
export const passedPlain = plain(maybeFailed);
export const passedPlainAsync = plainAsync(failed);
export const passedAny = parse(anything);
export type Passed = [
  Expect<Equal<typeof passed, string | SideEffect<'LOW' | 'OLD'>>>,
  Expect<Equal<typeof passedMaybe, string | SideEffect<'LOW' | 'OLD'>>>,
  Expect<Equal<typeof passedTwo, string | SideEffect<'LOW' | 'OLD' | { code: 'NEW' }>>>,
  Expect<Equal<typeof passedPlain, string | SideEffect<'OLD'>>>,
  Expect<Equal<typeof passedPlainAsync, Promise<string | SideEffect<'OLD'>>>>,
  Expect<Equal<typeof passedAny, string | SideEffect<'LOW'>>>
];

// `unknown` inputs, from() and optional inputs.
export const check = pipeSideEffect((x: unknown) => (x ? 1 : fail('NOTHING')));
export const start = pipeAsyncSideEffect(from(1), async (n) => (n > 0 ? n : fail('LOW')));
export const optional = pipeSideEffect((n?: number) => (n ? n : fail('NONE')), (n) => n + 1);
export const checked = pipe(1, parse, check);
export const startPassed = start(failed);
export type UnknownInput = [
  Expect<Equal<ReturnType<typeof check>, 1 | SideEffect<'NOTHING'>>>,
  Expect<Equal<typeof checked, 1 | SideEffect<'LOW' | 'NOTHING'>>>,
  Expect<Equal<ReturnType<typeof start>, Promise<number | SideEffect<'LOW'>>>>,
  Expect<Equal<typeof startPassed, Promise<number | SideEffect<'LOW' | 'OLD'>>>>,
  Expect<Equal<ReturnType<typeof optional>, number | SideEffect<'NONE'>>>,
  Expect<Equal<Parameters<typeof optional>, [input?: number | undefined]>>
];
start();
optional();

// The same for a value of a generic type, and for several unrelated effects.
export const serialize = pipeSideEffect((x: unknown) => String(x), (s) => s.length);
export const sizeOf = <T,>(value: T): number => serialize(value);
export const sizeOrFailure = <T, E>(value: T | SideEffect<E>): number | SideEffect<E> => serialize(value);
export const parseOrFailure = <E,>(value: number | SideEffect<E>): string | SideEffect<'LOW' | E> => parse(value);
export const parseAllFailures = <E,>(value: number | SideEffect<E>): Promise<string | SideEffect<'LOW' | E>> => parseAsync(value);
export const serialized = serialize(twoFailures);
export const serializedFailure = serialize(failed);
export const serializedAny = serialize(anything);
declare const unknownFailure: SideEffect<unknown>;
export const passedUnknown = parse(unknownFailure);
export type UnknownInputEffects = [
  Expect<Equal<typeof serialized, number | SideEffect<'OLD' | { code: 'NEW' }>>>,
  Expect<Equal<typeof serializedFailure, number | SideEffect<'OLD'>>>,
  Expect<Equal<typeof serializedAny, number>>,
  Expect<Equal<ReturnType<typeof serialize>, number>>,
  Expect<Equal<typeof passedUnknown, string | SideEffect<unknown>>>
];

// The first step never receives a SideEffect, also when it is declared to.
export const declared = pipeSideEffect((r: string | SideEffect<'LOW'>) => String(r), (s) => s.length);
export const nestedDeclared = pipe(1, parse, declared);
export type Declared = [
  Expect<Equal<Parameters<typeof declared>, [input: string]>>,
  Expect<Equal<typeof nestedDeclared, number | SideEffect<'LOW'>>>
];

// A pipeline saved inside a generic function can be called there.
export const size = <T,>(items: T[]) => pipeSideEffect((v: T[]) => v.length, parse)(items);
export const label = <T,>(value: T) => {
  const run = pipeAsyncSideEffect(async (v: T) => (v ? String(v) : fail('FALSY')), measure);
  return run(value);
};
export const idOf = <T extends { id: number }>(row: T | null) =>
  pipeSideEffect((v: T | null) => (v ? v.id : fail('MISSING')), parse)(row);
export const describe = <T,>(value: T) => pipeSideEffect((v: T | SideEffect<'OLD'>) => String(v), measure)(value);
export const withParse = <T,>(read: (value: T) => number) => pipeSideEffect(read, parse);
export const readLength = withParse((s: string) => s.length);
const sized = size(['a']);
const labelled = label(1);
const id = idOf({ id: 1 });
const described = describe(1);
export type Generic = [
  Expect<Equal<typeof sized, string | SideEffect<'LOW'>>>,
  Expect<Equal<typeof labelled, Promise<number | SideEffect<'FALSY' | 'EMPTY'>>>>,
  Expect<Equal<typeof id, string | SideEffect<'MISSING' | 'LOW'>>>,
  Expect<Equal<typeof described, number | SideEffect<'EMPTY'>>>,
  Expect<Equal<ReturnType<typeof readLength>, string | SideEffect<'LOW'>>>,
  Expect<Equal<Parameters<typeof readLength>, [input: string]>>
];

// pipeWithDeps follows the same rules.
type Deps = { min: number };
export const above = pipeWithDeps(pipeSideEffect)((n: number, deps: Deps) => (n > deps.min ? n : fail('BELOW')), parse);
export const aboveAsync = pipeWithDeps(pipeAsyncSideEffect)(parseAsync, async (s, deps: Deps) => s.length + deps.min);
export const aboveFrom = pipeWithDeps(pipeSideEffect)(from(1), (n, deps: Deps) => (n > deps.min ? n : fail('BELOW')));
const aboveCalled = above(1)({ min: 0 });
const abovePassed = above(failed)({ min: 0 });
const aboveFromPassed = aboveFrom(failed)({ min: 0 });
export const aboveStep = pipeSideEffect(1, above, (run) => run({ min: 0 }));
export type WithDeps = [
  Expect<Equal<typeof aboveCalled, string | SideEffect<'BELOW' | 'LOW'>>>,
  Expect<Equal<typeof abovePassed, string | SideEffect<'BELOW' | 'LOW' | 'OLD'>>>,
  Expect<Equal<typeof aboveFromPassed, number | SideEffect<'BELOW' | 'OLD'>>>,
  Expect<Equal<typeof aboveStep, string | SideEffect<'BELOW' | 'LOW'>>>,
  Expect<Equal<ReturnType<ReturnType<typeof above>>, string | SideEffect<'BELOW' | 'LOW'>>>,
  Expect<Equal<ReturnType<ReturnType<typeof aboveAsync>>, Promise<number | SideEffect<'LOW'>>>>,
  Expect<Equal<Parameters<typeof above>, [input: number]>>
];

// Wrong uses stay errors.
// @ts-expect-error parse takes a number
parse('a');
// @ts-expect-error parse takes a number, also next to a SideEffect
parse(null! as string | SideEffect<'OLD'>);
// @ts-expect-error await the Promise first
parse(Promise.resolve(1));
// @ts-expect-error measure returns a number
pipeSideEffect(1, parse, measure, measure);
// @ts-expect-error the pipeline can fail
export const neverFails: (n: number) => string = parse;
// @ts-expect-error a step after parse in pipe also receives its SideEffect
pipe(1, parse, (s: string) => s.length);
// @ts-expect-error the result of a saved pipeline is not any
nested.missing;
