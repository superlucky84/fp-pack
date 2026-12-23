import { SideEffect, isSideEffect, pipeSideEffect, runPipeResult } from 'fp-pack';
import { isBlocked, saveContacts } from './services.ts';
import type { Contact, Reply } from './services.ts';

const reply = (status: number, body: string[]): Reply => ({ status, body });

const parseRow = (row: string): Contact => {
    const comma = row.indexOf(',');

    return comma === -1
        ? { name: row.trim(), email: '' }
        : { name: row.slice(0, comma).trim(), email: row.slice(comma + 1).trim() };
};

const checkRow = pipeSideEffect(
    parseRow,
    (contact) =>
        contact.name !== '' ? contact : SideEffect.of(() => 'MISSING_NAME' as const),
    (contact) =>
        contact.email.includes('@') ? contact : SideEffect.of(() => 'INVALID_EMAIL' as const),
    (contact) =>
        isBlocked(contact.email) ? SideEffect.of(() => 'BLOCKED' as const) : contact
);

const requireRows = (rows: string[]) =>
    rows.length > 0 ? rows : SideEffect.of(() => reply(400, ['NO_ROWS']));

const checkRows = (rows: string[]) => {
    const results = rows.map((row) => checkRow(row));
    const problems = results.flatMap((result, index) =>
        isSideEffect(result) ? [`${index + 1}: ${result.effect()}`] : []
    );

    return problems.length > 0
        ? SideEffect.of(() => reply(422, problems))
        : results.flatMap((result) => (isSideEffect(result) ? [] : [result]));
};

const save = (contacts: Contact[]): Reply => {
    saveContacts(contacts);
    return reply(200, ['SAVED']);
};

const importPipeline = pipeSideEffect(requireRows, checkRows, save);

export function importContacts(rows: string[]): Reply {
    return runPipeResult(importPipeline(rows));
}
