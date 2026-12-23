import type { Case } from './world.ts';
import { StorageError } from './services.ts';
import { uploadReport } from './solution.ts';

const boom = new Error('announcer is down');
const network = new StorageError('NETWORK');
const typeError = new TypeError('not a StorageError');
const text = '{"title":"Q3 Sales Korea"}';
const key = 'reports/q3-sales-korea';
const run = () => uploadReport(text);
const put = `putObject ${key} ${text}`;
const told = `announce ${key}`;
const bad = (name: string, input: string, status: number, body: string): Case => ({ name, kind: 'failure', run: () => uploadReport(input), expect: { status, body }, calls: [] });

export const cases: Case[] = [
  { name: 'stored', kind: 'success', run, expect: { status: 201, body: key }, calls: [put, told] },
  bad('not JSON', '{title', 400, 'INVALID_JSON'),
  bad('no title', '{"name":"x"}', 422, 'MISSING_TITLE'),
  bad('empty title', '{"title":""}', 422, 'MISSING_TITLE'),
  bad('title is a number', '{"title":3}', 422, 'MISSING_TITLE'),
  bad('JSON null', 'null', 422, 'MISSING_TITLE'),
  { name: 'quota', kind: 'failure', answers: { putObject: [new StorageError('QUOTA_EXCEEDED')] }, run, expect: { status: 507, body: 'QUOTA_EXCEEDED' }, calls: [put] },
  { name: 'access denied', kind: 'failure', answers: { putObject: [new StorageError('ACCESS_DENIED')] }, run, expect: { status: 403, body: 'ACCESS_DENIED' }, calls: [put] },
  { name: 'other storage error', kind: 'exception', answers: { putObject: [network] }, run, expect: network, calls: [put] },
  { name: 'another error from putObject', kind: 'exception', answers: { putObject: [typeError] }, run, expect: typeError, calls: [put] },
  { name: 'announce throws', kind: 'exception', answers: { announce: [boom] }, run, expect: boom, calls: [put, told] },
];
