import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { checkCredit, findAccount, savePlan } from './services.ts';
import type { Account, Plan, Reply } from './services.ts';

type Request = { accountId: string; plan: Plan };
type Change = { account: Account; plan: Plan };

const STATUS: Record<'ACCOUNT_NOT_FOUND' | 'SAME_PLAN' | 'LOW_SCORE' | 'UNDER_REVIEW', number> = {
  ACCOUNT_NOT_FOUND: 404,
  SAME_PLAN: 409,
  LOW_SCORE: 402,
  UNDER_REVIEW: 423,
};

const load = async ({ accountId, plan }: Request) => {
  const account = await findAccount(accountId);
  return account ? { account, plan } : SideEffect.of(() => 'ACCOUNT_NOT_FOUND' as const);
};

const checkPlan = (change: Change) =>
  change.account.plan === change.plan ? SideEffect.of(() => 'SAME_PLAN' as const) : change;

const checkScore = async (change: Change) => {
  const credit = await checkCredit(change.account.id);
  // Only an explicit 'OK' lets the plan change. 'LOW_SCORE' and 'UNDER_REVIEW'
  // (and anything else) stop the pipeline before save.
  if (credit === 'OK') return change;
  return SideEffect.of(() => credit);
};

const save = async ({ account, plan }: Change) => {
  await savePlan(account.id, plan);
  return plan;
};

const process = pipeAsyncSideEffect(load, checkPlan, checkScore, save);

export const changePlan = async (request: Request): Promise<Reply> =>
  matchSideEffect(await process(request), {
    value: (plan) => ({ status: 200, body: plan }),
    effect: (failure) => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    },
  });
