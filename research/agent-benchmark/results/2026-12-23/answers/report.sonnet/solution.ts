import { pipeAsyncSideEffect, matchSideEffect, SideEffect } from 'fp-pack';
import { putObject, announce, StorageError, type Reply } from './services.ts';

// The parsed value is wrapped, because a bare `unknown` would absorb the SideEffect type
const parseJson = (text: string) => {
    try {
        const data: unknown = JSON.parse(text);
        return { data };
    } catch (error) {
        if (error instanceof SyntaxError) {
            return SideEffect.of(() => ({ status: 400, body: 'INVALID_JSON' }) as const);
        }
        throw error;
    }
};

const readTitle = ({ data }: { data: unknown }) =>
    typeof data === 'object' &&
    data !== null &&
    'title' in data &&
    typeof data.title === 'string' &&
    data.title !== ''
        ? data.title
        : SideEffect.of(() => ({ status: 422, body: 'MISSING_TITLE' }) as const);

const toKey = (title: string) => `reports/${title.toLowerCase().replace(/ /g, '-')}`;

const store = (content: string) => async (key: string) => {
    try {
        await putObject(key, content);
        return key;
    } catch (error) {
        if (error instanceof StorageError) {
            if (error.code === 'QUOTA_EXCEEDED') {
                return SideEffect.of(() => ({ status: 507, body: 'QUOTA_EXCEEDED' }) as const);
            }
            if (error.code === 'ACCESS_DENIED') {
                return SideEffect.of(() => ({ status: 403, body: 'ACCESS_DENIED' }) as const);
            }
        }
        throw error;
    }
};

const announceKey = async (key: string) => {
    await announce(key);
    return key;
};

export async function uploadReport(text: string): Promise<Reply> {
    const result = await pipeAsyncSideEffect(
        text,
        parseJson,
        readTitle,
        toKey,
        store(text),
        announceKey
    );

    return matchSideEffect(result, {
        value: (key): Reply => ({ status: 201, body: key }),
        effect: (failure): Reply => failure.effect()
    });
}
