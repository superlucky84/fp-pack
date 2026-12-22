import { ResultAsync, err, ok, okAsync } from 'neverthrow';
import { STATUS, chargeCard, getStock, sendEmail } from './services.ts';
import type { Order, Reply } from './services.ts';

const validate = (order: Order) =>
  order.qty > 0 ? ok(order) : err('INVALID_QTY' as const);

const checkStock = (order: Order) =>
  ResultAsync.fromSafePromise(getStock(order.item)).andThen((stock) =>
    stock >= order.qty ? ok(order) : err('OUT_OF_STOCK' as const)
  );

const charge = (order: Order) =>
  ResultAsync.fromSafePromise(chargeCard(order.card, order.qty)).andThen(
    (payment) =>
      payment.ok
        ? ok({ ...order, receipt: payment.receipt })
        : err('CARD_DECLINED' as const)
  );

const notify = (paid: Order & { receipt: string }) =>
  ResultAsync.fromSafePromise(sendEmail(paid.email, paid.receipt)).map(
    () => paid.receipt
  );

export const placeOrder = (order: Order) =>
  okAsync(order)
    .andThen(validate)
    .andThen(checkStock)
    .andThen(charge)
    .andThen(notify);
// (order: Order) => ResultAsync<
//   string,
//   'INVALID_QTY' | 'OUT_OF_STOCK' | 'CARD_DECLINED'
// >

export const handle = (order: Order): Promise<Reply> =>
  placeOrder(order).match(
    (receipt) => ({ status: 200, body: receipt }),
    (code) => ({ status: STATUS[code], body: code })
  );
