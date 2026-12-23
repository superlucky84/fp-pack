import type { PathKey } from './pathKey';

export type At<T, K extends PathKey> = T extends null | undefined
  ? undefined
  : T extends readonly (infer U)[]
    ? K extends keyof T
      ? K extends number | `${number}`
        ? number extends T['length']
          ? T[K] | undefined
          : T[K]
        : T[K]
      : K extends number | `${number}`
        ? U | undefined
        : undefined
    : K extends keyof T
      ? T[K]
      : undefined;

// The path comes first in PathValue and SetPath: while it is open, the whole type stays open and
// keeps its name in declaration files (declarations.type-test.ts).
export type PathValue<T, P extends readonly PathKey[], D extends unknown[] = []> = P extends readonly [
  infer K extends PathKey,
  ...infer Rest extends PathKey[]
]
  ? D['length'] extends 8
    ? unknown
    : PathValue<At<T, K>, Rest, [...D, 0]>
  : number extends P['length']
    ? unknown
    : T;

export type SetKey<T, K extends PathKey, V> = T extends readonly (infer U)[]
  ? K extends number | `${number}`
    ? Array<U | V>
    : Omit<T, K> & Record<K, V>
  : T extends object
    ? Omit<T, K> & Record<K, V>
    : K extends number | `${number}`
      ? V[]
      : Record<K, V>;

export type SetPath<T, P extends readonly PathKey[], V, D extends unknown[] = []> = P extends readonly [
  infer K extends PathKey,
  ...infer Rest extends PathKey[]
]
  ? number extends P['length']
    ? unknown
    : D['length'] extends 8
      ? unknown
      : SetKey<T, K, SetPath<At<T, K>, Rest, V, [...D, 0]>>
  : number extends P['length']
    ? unknown
    : V;
