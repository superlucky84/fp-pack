import type { Case } from './world.ts';
import { refund } from './solution.ts';

const boom = new Error('connection lost');
const request = { paymentId: 'p-1', amount: 20 };
const payment = { id: 'p-1', amount: 50, ageInDays: 3 };
const run = () => refund(request);
const found = 'findPayment p-1';
const sent = 'sendRefund p-1 20';
const written = 'writeLedger p-1 r-1 20';

export const cases: Case[] = [
  { name: 'refund', kind: 'success', run, expect: { status: 200, body: 'r-1' }, calls: [found, sent, written] },
  { name: 'refund of the whole payment on day 30', kind: 'success', answers: { findPayment: [{ ...payment, amount: 20, ageInDays: 30 }] }, run, expect: { status: 200, body: 'r-1' }, calls: [found, sent, written] },
  { name: 'amount 0', kind: 'failure', run: () => refund({ ...request, amount: 0 }), expect: { status: 400, body: 'INVALID_AMOUNT' }, calls: [] },
  { name: 'no payment', kind: 'failure', answers: { findPayment: [undefined] }, run, expect: { status: 404, body: 'PAYMENT_NOT_FOUND' }, calls: [found] },
  { name: 'day 31', kind: 'failure', answers: { findPayment: [{ ...payment, ageInDays: 31 }] }, run, expect: { status: 409, body: 'TOO_OLD' }, calls: [found] },
  { name: 'more than the payment', kind: 'failure', answers: { findPayment: [{ ...payment, amount: 19 }] }, run, expect: { status: 409, body: 'AMOUNT_TOO_HIGH' }, calls: [found] },
  { name: 'bank rejects', kind: 'failure', answers: { sendRefund: [{ sent: false }] }, run, expect: { status: 502, body: 'BANK_REJECTED' }, calls: [found, sent] },
  { name: 'findPayment throws', kind: 'exception', answers: { findPayment: [boom] }, run, expect: boom, calls: [found] },
  { name: 'sendRefund throws', kind: 'exception', answers: { sendRefund: [boom] }, run, expect: boom, calls: [found, sent] },
  { name: 'writeLedger throws', kind: 'exception', answers: { writeLedger: [boom] }, run, expect: boom, calls: [found, sent, written] },
];
