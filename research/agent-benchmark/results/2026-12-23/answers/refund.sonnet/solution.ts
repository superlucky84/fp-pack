import { pipeAsyncSideEffect, runPipeResult, SideEffect } from 'fp-pack';
import { findPayment, sendRefund, writeLedger } from './services.ts';
import type { LedgerEntry, Payment, Reply } from './services.ts';

type RefundRequest = { paymentId: string; amount: number };
type Found = { request: RefundRequest; payment: Payment };

const MAX_AGE_IN_DAYS = 30;

const fail = (status: number, body: string) =>
    SideEffect.of((): Reply => ({ status, body }));

const checkAmount = (request: RefundRequest) =>
    request.amount > 0 ? request : fail(400, 'INVALID_AMOUNT');

const loadPayment = async (request: RefundRequest) => {
    const payment = await findPayment(request.paymentId);
    return payment === undefined
        ? fail(404, 'PAYMENT_NOT_FOUND')
        : { request, payment };
};

const checkAge = (found: Found) =>
    found.payment.ageInDays <= MAX_AGE_IN_DAYS ? found : fail(409, 'TOO_OLD');

const checkLimit = (found: Found) =>
    found.request.amount <= found.payment.amount
        ? found.request
        : fail(409, 'AMOUNT_TOO_HIGH');

const sendMoney = async ({ paymentId, amount }: RefundRequest) => {
    const answer = await sendRefund(paymentId, amount);
    return answer.sent
        ? { paymentId, refundId: answer.refundId, amount }
        : fail(502, 'BANK_REJECTED');
};

const recordRefund = async (entry: LedgerEntry) => {
    await writeLedger(entry);
    return entry;
};

const toReply = ({ refundId }: LedgerEntry): Reply => ({ status: 200, body: refundId });

const refundPipeline = pipeAsyncSideEffect(
    checkAmount,
    loadPayment,
    checkAge,
    checkLimit,
    sendMoney,
    recordRefund,
    toReply
);

export async function refund(request: RefundRequest): Promise<Reply> {
    return runPipeResult(await refundPipeline(request));
}
