import { pipeAsyncSideEffect, runPipeResult, SideEffect } from 'fp-pack';
import { StorageError, announce, putObject } from './services.ts';
import type { Reply } from './services.ts';

type Parsed = { text: string; value: unknown };
type Keyed = { text: string; key: string };

const fail = (status: number, body: string): SideEffect<Reply> =>
  SideEffect.of((): Reply => ({ status, body }));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseJson = (text: string): Parsed | SideEffect<Reply> => {
  try {
    const value: unknown = JSON.parse(text);
    return { text, value };
  } catch {
    return fail(400, 'INVALID_JSON');
  }
};

const readTitle = ({ text, value }: Parsed): Keyed | SideEffect<Reply> => {
  const title = isRecord(value) ? value.title : undefined;
  if (typeof title !== 'string' || title.length === 0) {
    return fail(422, 'MISSING_TITLE');
  }
  return { text, key: `reports/${title.toLowerCase().replace(/ /g, '-')}` };
};

const store = async ({ text, key }: Keyed): Promise<Keyed | SideEffect<Reply>> => {
  try {
    await putObject(key, text);
    return { text, key };
  } catch (error: unknown) {
    if (error instanceof StorageError && error.code === 'QUOTA_EXCEEDED') {
      return fail(507, 'QUOTA_EXCEEDED');
    }
    if (error instanceof StorageError && error.code === 'ACCESS_DENIED') {
      return fail(403, 'ACCESS_DENIED');
    }
    throw error;
  }
};

const announceKey = async ({ key }: Keyed): Promise<string> => {
  await announce(key);
  return key;
};

const toReply = (key: string): Reply => ({ status: 201, body: key });

export async function uploadReport(text: string): Promise<Reply> {
  return await runPipeResult(
    pipeAsyncSideEffect(text, parseJson, readTitle, store, announceKey, toReply)
  );
}
