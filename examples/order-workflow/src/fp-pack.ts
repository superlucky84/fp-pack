import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { STATUS, chargeCard, getStock, sendEmail } from './services.ts';
import type { Order, Reply } from './services.ts';

const validate = (order: Order) =>
  order.qty > 0 ? order : SideEffect.of(() => 'INVALID_QTY' as const);

const checkStock = async (order: Order) =>
  (await getStock(order.item)) >= order.qty
    ? order
    : SideEffect.of(() => 'OUT_OF_STOCK' as const);

const charge = async (order: Order) => {
  const payment = await chargeCard(order.card, order.qty);
  return payment.ok
    ? { ...order, receipt: payment.receipt }
    : SideEffect.of(() => 'CARD_DECLINED' as const);
};

const notify = async (paid: Order & { receipt: string }) => {
  await sendEmail(paid.email, paid.receipt);
  return paid.receipt;
};

export const placeOrder = pipeAsyncSideEffect(
  validate,
  checkStock,
  charge,
  notify
);
// (order: Order) => Promise<
//   string | SideEffect<'INVALID_QTY' | 'OUT_OF_STOCK' | 'CARD_DECLINED'>
// >

export const handle = async (order: Order): Promise<Reply> =>
  matchSideEffect(await placeOrder(order), {
    value: (receipt) => ({ status: 200, body: receipt }),
    effect: (failure) => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    },
  });
