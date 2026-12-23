import type { Case } from './world.ts';
import { quote } from './solution.ts';

const boom = new Error('connection lost');
const timeout = { error: 'TIMEOUT' };
const unsupported = { error: 'UNSUPPORTED_ZIP' };
const run = () => quote({ zip: '04524', kg: 2 });
const primary = 'askPrimary 04524 2';
const backup = 'askBackup 04524 2';

export const cases: Case[] = [
  { name: 'primary', kind: 'success', run, expect: { status: 200, body: 'primary 12.50' }, calls: [primary] },
  { name: 'primary after two timeouts', kind: 'success', answers: { askPrimary: [timeout, timeout] }, run, expect: { status: 200, body: 'primary 12.50' }, calls: [primary, primary, primary] },
  { name: 'backup after three timeouts', kind: 'success', answers: { askPrimary: [timeout, timeout, timeout] }, run, expect: { status: 200, body: 'backup 9.00' }, calls: [primary, primary, primary, backup] },
  { name: 'weight 0', kind: 'failure', run: () => quote({ zip: '04524', kg: 0 }), expect: { status: 400, body: 'INVALID_WEIGHT' }, calls: [] },
  { name: 'unsupported by primary', kind: 'failure', answers: { askPrimary: [unsupported] }, run, expect: { status: 422, body: 'UNSUPPORTED_ZIP' }, calls: [primary] },
  { name: 'unsupported after a timeout', kind: 'failure', answers: { askPrimary: [timeout, unsupported] }, run, expect: { status: 422, body: 'UNSUPPORTED_ZIP' }, calls: [primary, primary] },
  { name: 'unsupported by backup', kind: 'failure', answers: { askPrimary: [timeout, timeout, timeout], askBackup: [unsupported] }, run, expect: { status: 422, body: 'UNSUPPORTED_ZIP' }, calls: [primary, primary, primary, backup] },
  { name: 'everybody times out', kind: 'failure', answers: { askPrimary: [timeout, timeout, timeout], askBackup: [timeout] }, run, expect: { status: 504, body: 'TIMEOUT' }, calls: [primary, primary, primary, backup] },
  { name: 'askPrimary throws', kind: 'exception', answers: { askPrimary: [boom] }, run, expect: boom, calls: [primary] },
  { name: 'askBackup throws', kind: 'exception', answers: { askPrimary: [timeout, timeout, timeout], askBackup: [boom] }, run, expect: boom, calls: [primary, primary, primary, backup] },
];
