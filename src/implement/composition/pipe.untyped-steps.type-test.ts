// Values and steps typed `any`, `unknown` or as a union must not cost the later steps
// their types: no `never` results, no implicitly `any` lambda parameters.
import { identity, pipe, pipeAsync, pipeAsyncSideEffect, pipeSideEffect, tap } from '../../index';
import type { SideEffect } from '../../index';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Expect<T extends true> = T;

declare const json: any;
declare const flag: boolean;
declare const log: (value: unknown) => void;
declare const parse: (n: number) => unknown;
const inc = (n: number) => n + 1;
const text = (n: number) => String(n);

// An `any` input, such as parsed JSON: an annotated first step types the rest.
export const fromAny = pipe(json, (id: string) => id.length, (n) => n + 1, (n) => n.toFixed());
export type FromAny = Expect<Equal<typeof fromAny, string>>;
export const fromAnyAsync = pipeAsync(json, async (id: string) => id.length, (n) => n + 1);
export type FromAnyAsync = Expect<Equal<typeof fromAnyAsync, Promise<number>>>;
export const fromAnyEffect = pipeSideEffect(json, (id: string) => id.length, (n) => n + 1);
export type FromAnyEffect = Expect<Equal<typeof fromAnyEffect, number | SideEffect<unknown>>>;
export const fromAnyAsyncEffect = pipeAsyncSideEffect(json, async (id: string) => id.length, (n) => n + 1);
export type FromAnyAsyncEffect = Expect<Equal<typeof fromAnyAsyncEffect, Promise<number | SideEffect<unknown>>>>;
export const fromAnyGeneric = pipe(json, (id: string) => id.length, identity);
export type FromAnyGeneric = Expect<Equal<typeof fromAnyGeneric, number>>;

// An `any` step hides its result: unknown, never `never`.
export const anyStep = pipe(1, inc, json);
export type AnyStep = Expect<Equal<typeof anyStep, unknown>>;
export const afterAnyStep = pipe(1, json, tap((value) => log(value)));
export type AfterAnyStep = Expect<Equal<typeof afterAnyStep, unknown>>;
export const afterAnyStepAsync = pipeAsync(1, json, tap((value) => log(value)));
export type AfterAnyStepAsync = Expect<Equal<typeof afterAnyStepAsync, Promise<unknown>>>;
export const afterAnyStepLambda = pipe(1, json, (value) => value);
export type AfterAnyStepLambda = Expect<Equal<typeof afterAnyStepLambda, unknown>>;
export const typedAfterAnyStep = pipe(1, json, (value: string) => value.length, (n) => n + 1);
export type TypedAfterAnyStep = Expect<Equal<typeof typedAfterAnyStep, number>>;
export const afterUnknown = pipe(1, parse, tap(log));
export type AfterUnknown = Expect<Equal<typeof afterUnknown, unknown>>;

// A step chosen at runtime passes the union of its results on.
export const unionStep = pipe(1, flag ? inc : text, (value: string | number) => value);
export type UnionStep = Expect<Equal<typeof unionStep, string | number>>;
export const unionLast = pipeAsync(1, inc, flag ? inc : text);
export type UnionLast = Expect<Equal<typeof unionLast, Promise<string | number>>>;
// @ts-expect-error the string branch does not fit the next step
pipe(1, flag ? inc : text, inc);

// A few explicit type arguments leave the others unknown, never `any`.
export const oneTypeArgument = pipe<number>(1, inc);
export type OneTypeArgument = Expect<Equal<typeof oneTypeArgument, unknown>>;
// @ts-expect-error the first step's result is unknown here
pipe<number>(1, inc, text);
