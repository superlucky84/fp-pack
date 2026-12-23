import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { confirmBooking, holdSlot, refundDeposit, releaseSlot, takeDeposit } from './services.ts';
import type { Reply } from './services.ts';

type BookingRequest = { slotId: string; customerId: string };
type Held = { customerId: string; holdId: string };
type Deposited = { holdId: string; depositId: string };

const STATUS = { SLOT_TAKEN: 409, CARD_DECLINED: 402, CARD_EXPIRED: 402, NOT_CONFIRMED: 409 };

const hold = async ({ slotId, customerId }: BookingRequest) => {
  const answer = await holdSlot(slotId);
  return answer.held
    ? { customerId, holdId: answer.holdId }
    : SideEffect.of(() => 'SLOT_TAKEN' as const);
};

const deposit = async ({ customerId, holdId }: Held): Promise<Deposited | SideEffect<'CARD_DECLINED' | 'CARD_EXPIRED'>> => {
  const answer = await takeDeposit(customerId, 10);
  if (answer.taken) return { holdId, depositId: answer.depositId };
  await releaseSlot(holdId);
  const reason = answer.reason;
  return SideEffect.of(() => reason);
};

const confirm = async ({ holdId, depositId }: Deposited): Promise<string | SideEffect<'NOT_CONFIRMED'>> => {
  if (await confirmBooking(holdId, depositId)) return holdId;
  await refundDeposit(depositId);
  await releaseSlot(holdId);
  return SideEffect.of(() => 'NOT_CONFIRMED' as const);
};

const bookingPipeline = pipeAsyncSideEffect(hold, deposit, confirm);

export async function book(request: BookingRequest): Promise<Reply> {
  return matchSideEffect(await bookingPipeline(request), {
    value: (holdId) => ({ status: 200, body: holdId }),
    effect: (failure) => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    },
  });
}
