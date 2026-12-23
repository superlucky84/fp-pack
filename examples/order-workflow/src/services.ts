// The outside world, shared by all four versions: plain async functions.
export type Order = { item: string; qty: number; card: string; email: string };
export type Payment = { ok: true; receipt: string } | { ok: false };
export type Reply = { status: number; body: string };

export const STATUS = { INVALID_QTY: 400, OUT_OF_STOCK: 409, CARD_DECLINED: 402 };

export class HttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

// For the tests: which services ran, and which one is down.
export const calls: string[] = [];
export const down = { email: false };

export async function getStock(item: string): Promise<number> {
  calls.push('stock');
  return item === 'book' ? 3 : 0;
}
export async function chargeCard(card: string, qty: number): Promise<Payment> {
  calls.push('charge');
  return card === 'empty' ? { ok: false } : { ok: true, receipt: `receipt-${qty}` };
}
export async function sendEmail(to: string, receipt: string): Promise<void> {
  calls.push('email');
  if (down.email) throw new Error('mail server down');
}
