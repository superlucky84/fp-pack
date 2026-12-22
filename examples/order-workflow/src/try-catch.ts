import { STATUS, chargeCard, getStock, sendEmail } from './services.ts';
import type { Order, Reply } from './services.ts';

class OrderError extends Error {
  code: keyof typeof STATUS;
  constructor(code: keyof typeof STATUS) {
    super(code);
    this.code = code;
  }
}

export async function placeOrder(order: Order) {
  if (order.qty <= 0) throw new OrderError('INVALID_QTY');
  const stock = await getStock(order.item);
  if (stock < order.qty) throw new OrderError('OUT_OF_STOCK');
  const payment = await chargeCard(order.card, order.qty);
  if (!payment.ok) throw new OrderError('CARD_DECLINED');
  await sendEmail(order.email, payment.receipt);
  return payment.receipt;
}
// (order: Order) => Promise<string>

export async function handle(order: Order): Promise<Reply> {
  try {
    return { status: 200, body: await placeOrder(order) };
  } catch (error) {
    if (error instanceof OrderError) {
      return { status: STATUS[error.code], body: error.code };
    }
    throw error;
  }
}
