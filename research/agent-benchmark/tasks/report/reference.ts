import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { StorageError, announce, putObject } from './services.ts';
import type { Reply } from './services.ts';

const STATUS = { INVALID_JSON: 400, MISSING_TITLE: 422, QUOTA_EXCEEDED: 507, ACCESS_DENIED: 403 };

const parse = (text: string) => {
  try {
    const json: unknown = JSON.parse(text);
    return { text, json };
  } catch {
    return SideEffect.of(() => 'INVALID_JSON' as const);
  }
};

const readTitle = ({ text, json }: { text: string; json: unknown }) =>
  typeof json === 'object' && json && 'title' in json && typeof json.title === 'string' && json.title
    ? { text, key: `reports/${json.title.toLowerCase().replaceAll(' ', '-')}` }
    : SideEffect.of(() => 'MISSING_TITLE' as const);

const store = async ({ text, key }: { text: string; key: string }) => {
  try {
    await putObject(key, text);
    return key;
  } catch (error) {
    if (error instanceof StorageError && error.code !== 'NETWORK') {
      const { code } = error;
      return SideEffect.of(() => code);
    }
    throw error;
  }
};

const process = pipeAsyncSideEffect(parse, readTitle, store, async (key) => {
  await announce(key);
  return key;
});

export const uploadReport = async (text: string): Promise<Reply> =>
  matchSideEffect(await process(text), {
    value: (key) => ({ status: 201, body: key }),
    effect: (failure) => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    },
  });
