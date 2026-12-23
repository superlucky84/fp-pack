import { findPayment, sendRefund, writeLedger } from './services.ts';
import type { Reply } from './services.ts';

type Request = { paymentId: string; amount: number };

const STATUS = {
  INVALID_AMOUNT: 400,
  PAYMENT_NOT_FOUND: 404,
  TOO_OLD: 409,
  AMOUNT_TOO_HIGH: 409,
  BANK_REJECTED: 502,
} as const;

type FailureCode = keyof typeof STATUS;

const fail = (code: FailureCode): Reply => ({ status: STATUS[code], body: code });

export async function refund(request: Request): Promise<Reply> {
  // 1. The amount must be greater than 0.
  if (!(request.amount > 0)) return fail('INVALID_AMOUNT');

  // 2. The payment must exist.
  const payment = await findPayment(request.paymentId);
  if (!payment) return fail('PAYMENT_NOT_FOUND');

  // 3. The payment must be at most 30 days old.
  if (payment.ageInDays > 30) return fail('TOO_OLD');

  // 4. The amount must not be more than the payment.
  if (request.amount > payment.amount) return fail('AMOUNT_TOO_HIGH');

  // 5. Send the money.
  const answer = await sendRefund(request.paymentId, request.amount);
  if (!answer.sent) return fail('BANK_REJECTED');

  // 6. Write the refund to the ledger.
  await writeLedger({
    paymentId: request.paymentId,
    refundId: answer.refundId,
    amount: request.amount,
  });

  // 7. Reply 200 with the refund id as the body.
  return { status: 200, body: answer.refundId };
}
