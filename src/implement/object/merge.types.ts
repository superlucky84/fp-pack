type OptionalKeys<T> = { [K in keyof T]-?: {} extends Pick<T, K> ? K : never }[keyof T];
type Simplify<T> = { [K in keyof T]: T[K] };

type MergeObjects<L, R> = Simplify<
  Omit<L, keyof R> &
    Pick<R, Exclude<keyof R, OptionalKeys<R>>> & {
      [K in Extract<OptionalKeys<R>, Exclude<keyof L, OptionalKeys<L>>>]-?: L[K] | R[K];
    } & { [K in Extract<OptionalKeys<R>, OptionalKeys<L>>]?: L[K] | R[K] } & Pick<R, Exclude<OptionalKeys<R>, keyof L>>
>;

// One name for each side: when only one of them is known, the rest keeps a name in declaration
// files. Without it, two `mergeDeep` steps in a pipe take 100,000 characters there
// (scripts/check-packed-pipe.mjs).
export type MergeResult<L, R> = L extends unknown ? MergeRight<L, R> : never;
export type MergeRight<L, R> = R extends unknown ? MergeObjects<L, R> : never;

type DeepValue<L, R, D extends unknown[]> = D['length'] extends 8
  ? unknown
  : L extends readonly unknown[]
    ? R
    : R extends readonly unknown[]
      ? R
      : L extends object
        ? R extends object
          ? DeepMergeResult<L, R, [...D, 0]>
          : R
        : R;

type DeepValues<L, R, D extends unknown[]> = {
  [K in keyof R]: K extends keyof L ? DeepValue<L[K], R[K], D> : R[K];
};

export type DeepMergeResult<L, R, D extends unknown[] = []> = L extends unknown ? DeepMergeRight<L, R, D> : never;
export type DeepMergeRight<L, R, D extends unknown[] = []> = R extends unknown
  ? MergeObjects<L, DeepValues<L, R, D>>
  : never;
