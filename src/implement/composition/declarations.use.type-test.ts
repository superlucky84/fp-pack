import { SideEffect } from '../../index';
import * as api from './declarations.type-test';

// Calls every export of declarations.type-test.ts with real values. scripts/check-packed-pipe.mjs
// compiles this file twice, with that source and with its declaration file, and the types of the
// results must be equal. The generic types themselves cannot be compared: TypeScript finds two
// equal open conditional types different.
type Item = { id: number; name?: string };
type Nested = { a: { b: number; c: 'keep' }; id: number };
type No = SideEffect<'NO'>;
declare const item: Item;
declare const maybeItem: Item | null;
declare const maybeName: string | null;
declare const nested: Nested;
declare const step: (x: Item) => Item | No;
declare const same: (x: Item) => Item;
declare const load: (x: Item) => Promise<Item>;
declare const loadOrStop: (x: Item) => Promise<Item | No>;
declare const user: { user: { profile: { names: { first: string }[] } } } | null;
declare const repository: api.Repository<Item>;
const items = [item];

export const results = {
  value: api.value(item),
  property: api.property(item),
  twoSteps: api.twoSteps(item),
  givenStep: api.givenStep(item, same),
  functionFirst: api.functionFirst(same)(item),
  noStep: api.noStep(item),
  fromValue: api.fromValue(item)(),
  handled: api.handled(item, step),
  asyncValue: api.asyncValue(item),
  asyncStep: api.asyncStep(item, load),
  asyncFunctionFirst: api.asyncFunctionFirst(load)(item),
  effectValue: api.effectValue(item),
  effectStep: api.effectStep(item, step),
  effectSaved: [api.effectSaved(step)(item), api.effectSaved(step)(step(item))],
  effectAnyStep: api.effectAnyStep((x: string) => x.length)('a'),
  effectFrom: api.effectFrom(item)(),
  asyncEffectValue: api.asyncEffectValue(item),
  asyncEffectStep: api.asyncEffectStep(item, loadOrStop),
  asyncEffectSaved: api.asyncEffectSaved(loadOrStop)(item),
  asyncEffectAnyStep: api.asyncEffectAnyStep(async (x: string) => x.length)('a'),
  strict: api.strict(item),
  asyncStrict: api.asyncStrict(item),
  effectStrict: api.effectStrict(item),
  asyncEffectStrict: api.asyncEffectStrict(item),
  deps: api.deps(item),
  depsAsync: api.depsAsync(item),
  depsEffect: api.depsEffect(item, step),
  depsEffectSaved: api.depsEffectSaved(step),
  depsAsyncEffectSaved: api.depsAsyncEffectSaved(loadOrStop),
  result: api.result(item),
  resultOf: [api.resultOf(item), api.resultOf(step(item)), api.resultOf(loadOrStop(item))],
  resultOfEffect: api.resultOfEffect(step(item)),
  resultOfPromise: api.resultOfPromise(item, loadOrStop),
  matched: api.matched(step(item)),
  merged: api.merged(item),
  mergedBoth: api.mergedBoth(item, { name: 1, more: true }),
  mergedDeep: api.mergedDeep(nested),
  mergedDeepBoth: api.mergedDeepBoth(nested, { a: { b: 'text' } }),
  mergedInPipe: api.mergedInPipe(item),
  mergedDeepInPipe: api.mergedDeepInPipe(nested),
  mergedDeepTwiceInPipe: api.mergedDeepTwiceInPipe(nested),
  mergedTwice: api.mergedTwice(nested),
  pathOf: api.pathOf(nested),
  pathOrOf: api.pathOrOf(nested),
  assocPathOf: api.assocPathOf(nested),
  pathBy: api.pathBy(['a', 'c'] as const)(nested),
  assocPathBy: api.assocPathBy(['a', 'c'] as const, nested),
  assocOf: api.assocOf(item),
  picked: api.picked(item),
  omitted: api.omitted(item),
  mapped: api.mapped(same)(items),
  curried: api.curried((a: Item, b) => (b > 1 ? a : item)),
  curriedAny: api.curriedAny((a: number, b: string) => a + b)(1)('b'),
  curriedSix: api.curriedSix((a: Item) => a)(item)(1, 2)(3, 4),
  curriedN: api.curriedN((a: Item, b) => (b > 1 ? a : item))(item)(1),
  conditional: api.conditional((a: Item) => a.id > 1)(item),
  whenOf: api.whenOf((a: Item) => a.id > 1)(item),
  present: [api.present(item), api.present(maybeItem)],
  idOrNull: [api.idOrNull(item), api.idOrNull(maybeItem)],
  severalDefaults: api.severalDefaults(maybeItem, item),
  severalKept: api.severalKept(maybeItem),
  severalEither: api.severalEither(maybeItem),
  severalExits: api.severalExits(maybeItem),
  severalAsyncExits: api.severalAsyncExits(maybeItem),
  whenSome: api.whenSome(items),
  severalSome: api.severalSome(items),
  eitherAll: api.eitherAll([items]),
  whenPassed: api.whenPassed(items, (a) => a.id > 1),
  guardOf: api.guardOf(maybeItem, item),
  guardAll: api.guardAll([maybeItem], item),
  severalGuards: api.severalGuards(maybeItem, item),
  condOf: api.condOf(maybeItem),
  condPipe: api.condPipe(maybeItem),
  condSaved: api.condSaved((a: Item) => a.id > 1)(item),
  severalConds: api.severalConds(maybeItem),
  tapped: api.tapped((a: Item) => void a)(item),
  streamed: api.streamed(items),
  streamFiltered: (xs: AsyncIterable<Item>) => api.streamFiltered(xs),
  flat: api.flat([[1, ['a']], [[true]]]),
  streamFlat: api.streamFlat([[1, ['a']], [[true]]]),
  zipped: api.zipped([1], new Set([2])),
  withDefaults: api.withDefaults({ retry: { wait: 1 }, name: 'a' }),
  withName: api.withName(item),
  someStep: api.someStep(items),
  orAnonymous: [api.orAnonymous(maybeName), api.orAnonymous(1)],
  orNo: api.orNo(items),
  guardedName: [api.guardedName(maybeName), api.guardedName(1)],
  guardedStep: [api.guardedStep(maybeName), api.guardedStep(1)],
  guardedText: [api.guardedText(maybeName), api.guardedText(1)],
  kindOf: api.kindOf(maybeName),
  itemOf: api.itemOf(maybeItem),
  sizeOf: api.sizeOf(maybeName),
  trimmed: api.trimmed(maybeName),
  compact: api.compact(['a', null]),
  neverNil: api.neverNil(item),
  hasNick: api.hasNick({ nick: maybeName }),
  notNil: [maybeItem].filter(api.notNil),
  notOne: [null, 1 as const, 2 as const].filter(api.notOne),
  isSet: [api.isSet(), api.isSet('a')],
  noTexts: [1, 'a'].filter(api.noTexts),
  streamNoTexts: api.streamNoTexts([1, 'a']),
  streamCompact: api.streamCompact([maybeItem]),
  noTextsOf: api.noTextsOf([1, 'a']),
  idIfNotNil: api.idIfNotNil(maybeItem),
  unlessNotNil: api.unlessNotNil(maybeItem),
  onlyList: [api.onlyList(item), api.onlyList(['a'])],
  isOne: api.isOne(1),
  readName: api.readName(user),
  setName: api.setName({ user: { profile: { names: [{ first: 'a', last: 'b' }] } } }),
  sixNumbers: [api.sixNumbers(1)(2, 3)(4, 5, 6), api.sixNumbers(1, 2)(3)(4)(5)],
  tools: [api.tools.pipe(item, (v) => v.id), api.tools.mergeDeep(nested, { id: 'a' }), api.tools.pipeWithDeps(api.tools.pipe)(item, (v) => v)],
  Repository: [repository.read(item), repository.write(item)],
} satisfies Record<keyof typeof api, unknown>;

type AnyResult = { [K in keyof typeof results]: 0 extends 1 & (typeof results)[K] ? K : never }[keyof typeof results];
export const anyResult: [AnyResult] extends [never] ? 'none' : AnyResult = 'none';
