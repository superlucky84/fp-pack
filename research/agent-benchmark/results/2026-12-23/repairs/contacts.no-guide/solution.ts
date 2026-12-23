import { isBlocked, saveContacts } from './services.ts';
import type { Contact, Reply } from './services.ts';

type Problem = 'MISSING_NAME' | 'INVALID_EMAIL' | 'BLOCKED';

const parse = (row: string): Contact => {
  const [name = '', email = ''] = row.split(',').map((part) => part.trim());
  return { name, email };
};

// Checks one row in the specified order and reports only its first problem.
const checkRow = (row: string): Contact | Problem => {
  const contact = parse(row);
  if (!contact.name) return 'MISSING_NAME';
  if (!contact.email.includes('@')) return 'INVALID_EMAIL';
  if (isBlocked(contact.email)) return 'BLOCKED';
  return contact;
};

const checkRows = (rows: string[]): { contacts: Contact[]; problems: string[] } => {
  const contacts: Contact[] = [];
  const problems: string[] = [];
  rows.forEach((row, index) => {
    const result = checkRow(row);
    if (typeof result === 'string') problems.push(`${index + 1}: ${result}`);
    else contacts.push(result);
  });
  return { contacts, problems };
};

export function importContacts(rows: string[]): Reply {
  if (rows.length === 0) return { status: 400, body: ['NO_ROWS'] };
  const { contacts, problems } = checkRows(rows);
  if (problems.length > 0) return { status: 422, body: problems };
  saveContacts(contacts);
  return { status: 200, body: ['SAVED'] };
}
