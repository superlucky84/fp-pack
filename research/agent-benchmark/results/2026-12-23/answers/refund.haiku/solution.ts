import { matchSideEffect, pipeAsyncSideEffect, SideEffect } from 'fp-pack';
import { findPayment, sendRefund, writeLedger } from './services.ts';
import type { Payment, Reply } from './services.ts';

type RefundRequest = { paymentId: string; amount: number };
type Found = { request: RefundRequest; payment: Payment };
type Sent = Found & { refundId: string };

const fail = (status: number, body: string) =>
  SideEffect.of((): Reply => ({ status, body }));

const checkAmount = (request: RefundRequest) =>
  request.amount > 0 ? request : fail(400, 'INVALID_AMOUNT');

const findOrFail = async (request: RefundRequest) => {
  const payment = await findPayment(request.paymentId);
  return payment === undefined ? fail(404, 'PAYMENT_NOT_FOUND') : { request, payment };
};

const checkAge = (found: Found) =>
  found.payment.ageInDays <= 30 ? found : fail(409, 'TOO_OLD');

const checkAmountHigh = (found: Found) =>
  found.request.amount <= found.payment.amount ? found : fail(409, 'AMOUNT_TOO_HIGH');

const sendOrFail = async (found: Found) => {
  const answer = await sendRefund(found.payment.id, found.request.amount);
  return answer.sent === true
    ? { ...found, refundId: answer.refundId }
    : fail(502, 'BANK_REJECTED');
};

const record = async (sent: Sent): Promise<Reply> => {
  await writeLedger({
    paymentId: sent.payment.id,
    refundId: sent.refundId,
    amount: sent.request.amount,
  });
  return { status: 200, body: sent.refundId };
};

export async function refund(request: RefundRequest): Promise<Reply> {
  const outcome = await pipeAsyncSideEffect(
    request,
    checkAmount,
    findOrFail,
    checkAge,
    checkAmountHigh,
    sendOrFail,
    record
  );
  return matchSideEffect(outcome, {
    value: (reply) => reply,
    effect: (failure) => failure.effect(),
  });
}
