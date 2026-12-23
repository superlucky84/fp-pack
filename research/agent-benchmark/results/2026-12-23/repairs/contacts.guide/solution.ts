import { SideEffect, isSideEffect, matchSideEffect, pipeSideEffect } from 'fp-pack';
import { isBlocked, saveContacts } from './services.ts';
import type { Contact, Reply } from './services.ts';

const parse = (row: string): Contact => {
  const [name = '', email = ''] = row.split(',').map((part) => part.trim());
  return { name, email };
};

// Sync steps that can fail: pipeSideEffect keeps the failure codes in the result type.
const checkRow = pipeSideEffect(
  parse,
  (contact) => (contact.name ? contact : SideEffect.of(() => 'MISSING_NAME' as const)),
  (contact) => (contact.email.includes('@') ? contact : SideEffect.of(() => 'INVALID_EMAIL' as const)),
  (contact) => (isBlocked(contact.email) ? SideEffect.of(() => 'BLOCKED' as const) : contact)
);

const checkRows = (rows: string[]): Contact[] | SideEffect<Reply> => {
  const contacts: Contact[] = [];
  const problems: string[] = [];
  rows.forEach((row, index) => {
    const result = checkRow(row);
    if (isSideEffect(result)) problems.push(`${index + 1}: ${result.effect()}`);
    else contacts.push(result);
  });
  return problems.length ? SideEffect.of((): Reply => ({ status: 422, body: problems })) : contacts;
};

const importRows = pipeSideEffect(
  (rows: string[]) => (rows.length ? rows : SideEffect.of((): Reply => ({ status: 400, body: ['NO_ROWS'] }))),
  checkRows,
  (contacts) => saveContacts(contacts)
);

export const importContacts = (rows: string[]): Reply =>
  matchSideEffect(importRows(rows), {
    value: () => ({ status: 200, body: ['SAVED'] }),
    effect: (failure) => failure.effect(),
  });
