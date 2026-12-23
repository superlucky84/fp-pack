import { pipeAsyncSideEffect, matchSideEffect, SideEffect } from 'fp-pack';
import type { Reply } from './services.ts';
import {
  holdSlot,
  releaseSlot,
  takeDeposit,
  refundDeposit,
  confirmBooking
} from './services.ts';

const DEPOSIT_AMOUNT = 10;

type Request = { slotId: string; customerId: string };
type Held = Request & { holdId: string };
type Paid = Held & { depositId: string };

const slotTaken = () => ({ status: 409, body: 'SLOT_TAKEN' } as const);
const notConfirmed = () => ({ status: 409, body: 'NOT_CONFIRMED' } as const);

// Step 1: hold the slot
const holdStep = async (request: Request) => {
  const hold = await holdSlot(request.slotId);
  return hold.held
    ? { ...request, holdId: hold.holdId }
    : SideEffect.of(slotTaken);
};

// Step 2: take the deposit; on failure release the hold first
const depositStep = async (held: Held) => {
  const deposit = await takeDeposit(held.customerId, DEPOSIT_AMOUNT);
  if (deposit.taken) {
    return { ...held, depositId: deposit.depositId };
  }
  const reason = deposit.reason;
  await releaseSlot(held.holdId);
  return SideEffect.of(() => ({ status: 402, body: reason } as const));
};

// Step 3: confirm; on failure refund, then release the hold
const confirmStep = async (paid: Paid) => {
  const confirmed = await confirmBooking(paid.holdId, paid.depositId);
  if (confirmed) {
    return paid;
  }
  await refundDeposit(paid.depositId);
  await releaseSlot(paid.holdId);
  return SideEffect.of(notConfirmed);
};

// Step 4: success reply carries the hold id
const successStep = (paid: Paid): Reply => ({ status: 200, body: paid.holdId });

export async function book(request: { slotId: string; customerId: string }): Promise<Reply> {
  const result = await pipeAsyncSideEffect(
    request,
    holdStep,
    depositStep,
    confirmStep,
    successStep
  );
  return matchSideEffect(result, {
    value: (reply: Reply): Reply => reply,
    effect: (failure) => failure.effect()
  });
}
