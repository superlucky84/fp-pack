import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { findPayment, sendRefund, writeLedger } from './services.ts';
import type { Payment, Reply } from './services.ts';

type RefundRequest = { paymentId: string; amount: number };

const STATUS = {
  INVALID_AMOUNT: 400,
  PAYMENT_NOT_FOUND: 404,
  TOO_OLD: 409,
  AMOUNT_TOO_HIGH: 409,
  BANK_REJECTED: 502,
};

const checkAmount = (request: RefundRequest) =>
  request.amount > 0 ? request : SideEffect.of(() => 'INVALID_AMOUNT' as const);

const load = async (request: RefundRequest) => {
  const payment = await findPayment(request.paymentId);
  return payment
    ? { ...request, payment }
    : SideEffect.of(() => 'PAYMENT_NOT_FOUND' as const);
};

const checkPayment = (refund: RefundRequest & { payment: Payment }) => {
  if (refund.payment.ageInDays > 30) return SideEffect.of(() => 'TOO_OLD' as const);
  if (refund.amount > refund.payment.amount) return SideEffect.of(() => 'AMOUNT_TOO_HIGH' as const);
  return refund;
};

const send = async ({ paymentId, amount }: RefundRequest) => {
  const answer = await sendRefund(paymentId, amount);
  return answer.sent
    ? { paymentId, amount, refundId: answer.refundId }
    : SideEffect.of(() => 'BANK_REJECTED' as const);
};

const refundPipeline = pipeAsyncSideEffect(
  checkAmount,
  load,
  checkPayment,
  send,
  async (entry) => {
    await writeLedger(entry);
    return entry.refundId;
  }
);

export async function refund(request: RefundRequest): Promise<Reply> {
  return matchSideEffect(await refundPipeline(request), {
    value: (refundId) => ({ status: 200, body: refundId }),
    effect: (failure) => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    },
  });
}
