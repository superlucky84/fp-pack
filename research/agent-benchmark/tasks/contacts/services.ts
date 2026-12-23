import { call } from './world.ts';

export type Reply = { status: number; body: string[] };
export type Contact = { name: string; email: string };

export function isBlocked(email: string): boolean {
  return call('isBlocked', [email], email.endsWith('@spam.example'));
}
export function saveContacts(contacts: Contact[]): void {
  return call('saveContacts', contacts.map(({ name, email }) => `${name}/${email}`), undefined);
}
