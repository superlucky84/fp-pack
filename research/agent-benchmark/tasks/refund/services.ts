import { call } from './world.ts';

export type Reply = { status: number; body: string };
export type Payment = { id: string; amount: number; ageInDays: number };
export type BankAnswer = { sent: true; refundId: string } | { sent: false };
export type LedgerEntry = { paymentId: string; refundId: string; amount: number };

/** `undefined` when there is no payment with this id. */
export async function findPayment(id: string): Promise<Payment | undefined> {
  return call('findPayment', [id], { id, amount: 50, ageInDays: 3 });
}
/** `sent: false` when the bank rejects the refund. */
export async function sendRefund(paymentId: string, amount: number): Promise<BankAnswer> {
  return call('sendRefund', [paymentId, amount], { sent: true, refundId: 'r-1' });
}
export async function writeLedger(entry: LedgerEntry): Promise<void> {
  const { paymentId, refundId, amount } = entry;
  return call('writeLedger', [paymentId, refundId, amount], undefined);
}
