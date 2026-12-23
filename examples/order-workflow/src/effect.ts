import { Effect } from 'effect';
import { STATUS, chargeCard, getStock, sendEmail } from './services.ts';
import type { Order, Reply } from './services.ts';

export const placeOrder = Effect.fn('placeOrder')(function* (order: Order) {
  if (order.qty <= 0) return yield* Effect.fail('INVALID_QTY' as const);
  const stock = yield* Effect.promise(() => getStock(order.item));
  if (stock < order.qty) return yield* Effect.fail('OUT_OF_STOCK' as const);
  const payment = yield* Effect.promise(() =>
    chargeCard(order.card, order.qty)
  );
  if (!payment.ok) return yield* Effect.fail('CARD_DECLINED' as const);
  yield* Effect.promise(() => sendEmail(order.email, payment.receipt));
  return payment.receipt;
});
// (order: Order) => Effect<
//   string,
//   'INVALID_QTY' | 'OUT_OF_STOCK' | 'CARD_DECLINED'
// >

export const handle = (order: Order): Promise<Reply> =>
  placeOrder(order).pipe(
    Effect.match({
      onSuccess: (receipt) => ({ status: 200, body: receipt }),
      onFailure: (code) => ({ status: STATUS[code], body: code }),
    }),
    Effect.runPromise
  );
