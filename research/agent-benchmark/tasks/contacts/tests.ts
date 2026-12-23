import type { Case } from './world.ts';
import { importContacts } from './solution.ts';

const boom = new Error('disk full');
const ann = 'Ann, ann@example.com';
const bob = ' Bob ,bob@example.com ';
const checked = ['isBlocked ann@example.com', 'isBlocked bob@example.com'];

export const cases: Case[] = [
  { name: 'two contacts', kind: 'success', run: () => importContacts([ann, bob]), expect: { status: 200, body: ['SAVED'] }, calls: [...checked, 'saveContacts Ann/ann@example.com Bob/bob@example.com'] },
  { name: 'no rows', kind: 'failure', run: () => importContacts([]), expect: { status: 400, body: ['NO_ROWS'] }, calls: [] },
  { name: 'every problem is listed', kind: 'failure', run: () => importContacts([', x@example.com', ann, 'Cid, eve@spam.example', 'Dan, dan.example.com']), expect: { status: 422, body: ['1: MISSING_NAME', '3: BLOCKED', '4: INVALID_EMAIL'] }, calls: ['isBlocked ann@example.com', 'isBlocked eve@spam.example'] },
  { name: 'first problem of a row', kind: 'failure', run: () => importContacts([' , nothing']), expect: { status: 422, body: ['1: MISSING_NAME'] }, calls: [] },
  { name: 'row without a comma', kind: 'failure', run: () => importContacts([ann, 'Bob']), expect: { status: 422, body: ['2: INVALID_EMAIL'] }, calls: ['isBlocked ann@example.com'] },
  { name: 'isBlocked throws', kind: 'exception', answers: { isBlocked: [boom] }, run: () => importContacts([ann]), expect: boom, calls: ['isBlocked ann@example.com'] },
  { name: 'saveContacts throws', kind: 'exception', answers: { saveContacts: [boom] }, run: () => importContacts([ann]), expect: boom, calls: ['isBlocked ann@example.com', 'saveContacts Ann/ann@example.com'] },
];
