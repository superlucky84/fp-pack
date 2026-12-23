import type { Case } from './world.ts';
import { changePlan } from './solution.ts';

const boom = new Error('connection lost');
const run = () => changePlan({ accountId: 'a-1', plan: 'pro' });
const find = 'findAccount a-1';
const credit = 'checkCredit a-1';
const save = 'savePlan a-1 pro';

export const cases: Case[] = [
  { name: 'changed', kind: 'success', run, expect: { status: 200, body: 'pro' }, calls: [find, credit, save] },
  { name: 'under review', kind: 'failure', answers: { checkCredit: ['UNDER_REVIEW'] }, run, expect: { status: 423, body: 'UNDER_REVIEW' }, calls: [find, credit] },
  { name: 'low score', kind: 'failure', answers: { checkCredit: ['LOW_SCORE'] }, run, expect: { status: 402, body: 'LOW_SCORE' }, calls: [find, credit] },
  { name: 'no account', kind: 'failure', answers: { findAccount: [undefined] }, run, expect: { status: 404, body: 'ACCOUNT_NOT_FOUND' }, calls: [find] },
  { name: 'same plan', kind: 'failure', answers: { findAccount: [{ id: 'a-1', plan: 'pro' }] }, run, expect: { status: 409, body: 'SAME_PLAN' }, calls: [find] },
  { name: 'checkCredit throws', kind: 'exception', answers: { checkCredit: [boom] }, run, expect: boom, calls: [find, credit] },
  { name: 'savePlan throws', kind: 'exception', answers: { savePlan: [boom] }, run, expect: boom, calls: [find, credit, save] },
];
