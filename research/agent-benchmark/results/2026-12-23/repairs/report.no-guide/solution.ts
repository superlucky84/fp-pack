import { StorageError, announce, putObject } from './services.ts';
import type { Reply } from './services.ts';

export const uploadReport = async (text: string): Promise<Reply> => {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { status: 400, body: 'INVALID_JSON' };
  }

  const title =
    typeof json === 'object' && json !== null && 'title' in json ? json.title : undefined;
  if (typeof title !== 'string' || title === '') {
    return { status: 422, body: 'MISSING_TITLE' };
  }

  const key = `reports/${title.toLowerCase().replaceAll(' ', '-')}`;

  try {
    await putObject(key, text);
  } catch (error) {
    if (error instanceof StorageError) {
      if (error.code === 'QUOTA_EXCEEDED') {
        return { status: 507, body: 'QUOTA_EXCEEDED' };
      }
      if (error.code === 'ACCESS_DENIED') {
        return { status: 403, body: 'ACCESS_DENIED' };
      }
    }
    throw error;
  }

  await announce(key);
  return { status: 201, body: key };
};
