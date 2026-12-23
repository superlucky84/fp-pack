import { pipeSideEffect, SideEffect, isSideEffect, runPipeResult } from 'fp-pack';
import { isBlocked, saveContacts } from './services.ts';
import type { Reply, Contact } from './services.ts';

type Problem = 'MISSING_NAME' | 'INVALID_EMAIL' | 'BLOCKED';

// "Name, email" -> { name, email }; a row without a comma has no email.
const parseRow = (row: string): Contact => {
  const comma = row.indexOf(',');
  return comma < 0
    ? { name: row.trim(), email: '' }
    : { name: row.slice(0, comma).trim(), email: row.slice(comma + 1).trim() };
};

const checkName = (contact: Contact) =>
  contact.name !== '' ? contact : SideEffect.of(() => 'MISSING_NAME' as const);

const checkEmail = (contact: Contact) =>
  contact.email.includes('@') ? contact : SideEffect.of(() => 'INVALID_EMAIL' as const);

const checkBlocked = (contact: Contact) =>
  isBlocked(contact.email) ? SideEffect.of(() => 'BLOCKED' as const) : contact;

// A row yields its first problem as a SideEffect, or its contact.
const validateRow = (row: string) =>
  pipeSideEffect(row, parseRow, checkName, checkEmail, checkBlocked);

export function importContacts(rows: string[]): Reply {
  if (rows.length === 0) {
    return { status: 400, body: ['NO_ROWS'] };
  }

  const problems: string[] = [];
  const contacts: Contact[] = [];

  rows.forEach((row, index) => {
    const result = validateRow(row);
    if (isSideEffect(result)) {
      const problem: Problem = runPipeResult(result);
      problems.push(`${index + 1}: ${problem}`);
    } else {
      contacts.push(result);
    }
  });

  if (problems.length > 0) {
    return { status: 422, body: problems };
  }

  saveContacts(contacts);
  return { status: 200, body: ['SAVED'] };
}
