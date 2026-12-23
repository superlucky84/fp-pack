import { SideEffect, matchSideEffect, pipeAsyncSideEffect } from 'fp-pack';
import { StorageError, announce, putObject } from './services.ts';
import type { Reply } from './services.ts';

const STATUS = { INVALID_JSON: 400, MISSING_TITLE: 422, QUOTA_EXCEEDED: 507, ACCESS_DENIED: 403 };

const titleOf = (json: unknown): string | undefined =>
  typeof json === 'object' && json !== null && 'title' in json && typeof json.title === 'string'
    ? json.title
    : undefined;

const parse = (text: string) => {
  try {
    const json: unknown = JSON.parse(text);
    return { text, json };
  } catch {
    return SideEffect.of(() => 'INVALID_JSON' as const);
  }
};

const readTitle = ({ text, json }: { text: string; json: unknown }) => {
  const title = titleOf(json);
  return title
    ? { text, key: `reports/${title.toLowerCase().replace(/ /g, '-')}` }
    : SideEffect.of(() => 'MISSING_TITLE' as const);
};

const store = async ({ text, key }: { text: string; key: string }) => {
  try {
    await putObject(key, text);
    return key;
  } catch (error) {
    if (
      error instanceof StorageError &&
      (error.code === 'QUOTA_EXCEEDED' || error.code === 'ACCESS_DENIED')
    ) {
      const code = error.code;
      return SideEffect.of(() => code);
    }
    throw error;
  }
};

const announceKey = async (key: string) => {
  await announce(key);
  return key;
};

const uploadPipeline = pipeAsyncSideEffect(parse, readTitle, store, announceKey);

export const uploadReport = async (text: string): Promise<Reply> =>
  matchSideEffect(await uploadPipeline(text), {
    value: (key): Reply => ({ status: 201, body: key }),
    effect: (failure): Reply => {
      const code = failure.effect();
      return { status: STATUS[code], body: code };
    }
  });
