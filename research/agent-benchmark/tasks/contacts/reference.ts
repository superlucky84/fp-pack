import { SideEffect, isSideEffect, matchSideEffect, pipeSideEffect } from 'fp-pack';
import { isBlocked, saveContacts } from './services.ts';
import type { Contact, Reply } from './services.ts';

const parse = (row: string): Contact => {
  const [name = '', email = ''] = row.split(',').map((part) => part.trim());
  return { name, email };
};

const checkRow = pipeSideEffect(
  parse,
  (contact) => (contact.name ? contact : SideEffect.of(() => 'MISSING_NAME' as const)),
  (contact) => (contact.email.includes('@') ? contact : SideEffect.of(() => 'INVALID_EMAIL' as const)),
  (contact) => (isBlocked(contact.email) ? SideEffect.of(() => 'BLOCKED' as const) : contact)
);

const checkRows = (rows: string[]) => {
  const contacts: Contact[] = [];
  const problems: string[] = [];
  rows.map(checkRow).forEach((result, index) => {
    if (isSideEffect(result)) problems.push(`${index + 1}: ${result.effect()}`);
    else contacts.push(result);
  });
  return problems.length ? SideEffect.of((): Reply => ({ status: 422, body: problems })) : contacts;
};

const process = pipeSideEffect(
  (rows: string[]) => (rows.length ? rows : SideEffect.of((): Reply => ({ status: 400, body: ['NO_ROWS'] }))),
  checkRows,
  (contacts) => saveContacts(contacts)
);

export const importContacts = (rows: string[]): Reply =>
  matchSideEffect(process(rows), {
    value: () => ({ status: 200, body: ['SAVED'] }),
    effect: (failure) => failure.effect(),
  });
