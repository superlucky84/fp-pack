import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { confirmBooking, holdSlot, refundDeposit, releaseSlot, takeDeposit } from './services.ts';
import type { Reply } from './services.ts';

type Request = { slotId: string; customerId: string };
type Held = { customerId: string; holdId: string };
type Deposited = { holdId: string; depositId: string };

const STATUS = { SLOT_TAKEN: 409, CARD_DECLINED: 402, CARD_EXPIRED: 402, NOT_CONFIRMED: 409 };

const hold = async ({ slotId, customerId }: Request) => {
  const answer = await holdSlot(slotId);
  return answer.held
    ? { customerId, holdId: answer.holdId }
    : SideEffect.of(() => 'SLOT_TAKEN' as const);
};

const deposit = async ({ customerId, holdId }: Held) => {
  const answer = await takeDeposit(customerId, 10);
  if (answer.taken) return { holdId, depositId: answer.depositId };
  const reason = answer.reason;
  await releaseSlot(holdId);
  return SideEffect.of(() => reason);
};

const confirm = async ({ holdId, depositId }: Deposited) => {
  if (await confirmBooking(holdId, depositId)) return holdId;
  await refundDeposit(depositId);
  await releaseSlot(holdId);
  return SideEffect.of(() => 'NOT_CONFIRMED' as const);
};

const process = pipeAsyncSideEffect(hold, deposit, confirm);

export const book = async (request: Request): Promise<Reply> =>
  matchSideEffect(await process(request), {
    value: (holdId) => ({ status: 200, body: holdId }),
    effect: (failure) => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    },
  });
