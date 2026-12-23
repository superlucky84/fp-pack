import { call } from './world.ts';

export type Reply = { status: number; body: string };
export type Plan = 'basic' | 'pro';
export type Account = { id: string; plan: Plan };

/**
 * - `OK`
 * - `LOW_SCORE`: the account cannot change its plan.
 * - `UNDER_REVIEW` (new): a person has to decide first. The account keeps its plan for now;
 *   reply `423` with body `UNDER_REVIEW`.
 */
export type Credit = 'OK' | 'LOW_SCORE' | 'UNDER_REVIEW';

/** `undefined` when there is no account with this id. */
export async function findAccount(id: string): Promise<Account | undefined> {
  return call('findAccount', [id], { id, plan: 'basic' });
}
export async function checkCredit(accountId: string): Promise<Credit> {
  return call('checkCredit', [accountId], 'OK');
}
export async function savePlan(accountId: string, plan: Plan): Promise<void> {
  return call('savePlan', [accountId, plan], undefined);
}
