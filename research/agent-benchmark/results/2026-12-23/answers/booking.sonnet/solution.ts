import { pipeAsyncSideEffect, runPipeResult, SideEffect } from 'fp-pack';
import {
    confirmBooking,
    holdSlot,
    refundDeposit,
    releaseSlot,
    takeDeposit,
    type Reply,
} from './services.ts';

type BookingRequest = { slotId: string; customerId: string };
type Held = { holdId: string; customerId: string };
type Paid = { holdId: string; depositId: string };

const DEPOSIT_AMOUNT = 10;

const fail = (status: number, body: string) =>
    SideEffect.of((): Reply => ({ status, body }));

const hold = async ({ slotId, customerId }: BookingRequest) => {
    const result = await holdSlot(slotId);
    return result.held
        ? { holdId: result.holdId, customerId }
        : fail(409, 'SLOT_TAKEN');
};

const pay = async ({ holdId, customerId }: Held) => {
    const deposit = await takeDeposit(customerId, DEPOSIT_AMOUNT);
    if (deposit.taken) {
        return { holdId, depositId: deposit.depositId };
    }
    await releaseSlot(holdId);
    return fail(402, deposit.reason);
};

const confirm = async ({ holdId, depositId }: Paid) => {
    if (await confirmBooking(holdId, depositId)) {
        return { status: 200, body: holdId };
    }
    await refundDeposit(depositId);
    await releaseSlot(holdId);
    return fail(409, 'NOT_CONFIRMED');
};

export async function book(request: BookingRequest): Promise<Reply> {
    return runPipeResult(await pipeAsyncSideEffect(request, hold, pay, confirm));
}
