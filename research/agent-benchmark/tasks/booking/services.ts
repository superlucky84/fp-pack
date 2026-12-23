import { call } from './world.ts';

export type Reply = { status: number; body: string };
export type Hold = { held: true; holdId: string } | { held: false };
export type Deposit =
  | { taken: true; depositId: string }
  | { taken: false; reason: 'CARD_DECLINED' | 'CARD_EXPIRED' };

/** `held: false` when somebody else has the slot. */
export async function holdSlot(slotId: string): Promise<Hold> {
  return call('holdSlot', [slotId], { held: true, holdId: 'h-1' });
}
export async function releaseSlot(holdId: string): Promise<void> {
  return call('releaseSlot', [holdId], undefined);
}
export async function takeDeposit(customerId: string, amount: number): Promise<Deposit> {
  return call('takeDeposit', [customerId, amount], { taken: true, depositId: 'd-1' });
}
export async function refundDeposit(depositId: string): Promise<void> {
  return call('refundDeposit', [depositId], undefined);
}
/** `false` when the appointment is not confirmed. */
export async function confirmBooking(holdId: string, depositId: string): Promise<boolean> {
  return call('confirmBooking', [holdId, depositId], true);
}
