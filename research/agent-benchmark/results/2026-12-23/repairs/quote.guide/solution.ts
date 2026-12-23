import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { askBackup, askPrimary } from './services.ts';
import type { Parcel, Reply } from './services.ts';

const STATUS = { INVALID_WEIGHT: 400, UNSUPPORTED_ZIP: 422, TIMEOUT: 504 };

const checkWeight = (parcel: Parcel) =>
  parcel.kg > 0 ? parcel : SideEffect.of(() => 'INVALID_WEIGHT' as const);

const askCarriers = async (parcel: Parcel) => {
  for (let tries = 0; tries < 3; tries += 1) {
    const answer = await askPrimary(parcel);
    if ('price' in answer) return { carrier: 'primary', price: answer.price };
    if (answer.error !== 'TIMEOUT') return SideEffect.of(() => answer.error);
  }
  const answer = await askBackup(parcel);
  return 'price' in answer
    ? { carrier: 'backup', price: answer.price }
    : SideEffect.of(() => answer.error);
};

const quoteFlow = pipeAsyncSideEffect(
  checkWeight,
  askCarriers,
  ({ carrier, price }) => `${carrier} ${price.toFixed(2)}`
);

export const quote = async (parcel: Parcel): Promise<Reply> =>
  matchSideEffect(await quoteFlow(parcel), {
    value: (body) => ({ status: 200, body }),
    effect: (failure) => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    },
  });
