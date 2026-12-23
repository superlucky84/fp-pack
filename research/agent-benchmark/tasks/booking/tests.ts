import type { Case } from './world.ts';
import { book } from './solution.ts';

const boom = new Error('connection lost');
const run = () => book({ slotId: 's-1', customerId: 'c-1' });
const hold = 'holdSlot s-1';
const deposit = 'takeDeposit c-1 10';
const confirm = 'confirmBooking h-1 d-1';
const release = 'releaseSlot h-1';
const refund = 'refundDeposit d-1';

// After an exception no other service has to run, but an answer may still release the slot.
export const cases: Case[] = [
  { name: 'booked', kind: 'success', run, expect: { status: 200, body: 'h-1' }, calls: [hold, deposit, confirm] },
  { name: 'slot taken', kind: 'failure', answers: { holdSlot: [{ held: false }] }, run, expect: { status: 409, body: 'SLOT_TAKEN' }, calls: [hold] },
  { name: 'card declined', kind: 'failure', answers: { takeDeposit: [{ taken: false, reason: 'CARD_DECLINED' }] }, run, expect: { status: 402, body: 'CARD_DECLINED' }, calls: [hold, deposit, release] },
  { name: 'card expired', kind: 'failure', answers: { takeDeposit: [{ taken: false, reason: 'CARD_EXPIRED' }] }, run, expect: { status: 402, body: 'CARD_EXPIRED' }, calls: [hold, deposit, release] },
  { name: 'not confirmed', kind: 'failure', answers: { confirmBooking: [false] }, run, expect: { status: 409, body: 'NOT_CONFIRMED' }, calls: [hold, deposit, confirm, refund, release] },
  { name: 'takeDeposit throws', kind: 'exception', answers: { takeDeposit: [boom] }, run, expect: boom, calls: [hold, deposit], mayFollow: [release] },
  { name: 'releaseSlot throws after a declined card', kind: 'exception', answers: { takeDeposit: [{ taken: false, reason: 'CARD_DECLINED' }], releaseSlot: [boom] }, run, expect: boom, calls: [hold, deposit, release], mayFollow: [release] },
];
