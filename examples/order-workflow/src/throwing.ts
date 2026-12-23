import { matchSideEffect } from 'fp-pack';
import { placeOrder } from './fp-pack.ts';
import { STATUS, HttpError, type Order } from './services.ts';

// For callers that expect exceptions
export const placeOrderOrThrow = async (order: Order) =>
  matchSideEffect(await placeOrder(order), {
    value: (receipt) => receipt,
    effect: (failure) => {
      throw new HttpError(STATUS[failure.effect()]);
    },
  });
// (order: Order) => Promise<string>
