import { call } from './world.ts';

export type Reply = { status: number; body: string };

export class StorageError extends Error {
  code: 'QUOTA_EXCEEDED' | 'ACCESS_DENIED' | 'NETWORK';
  constructor(code: StorageError['code']) {
    super(code);
    this.code = code;
  }
}

/** Throws a `StorageError` when the object cannot be stored. */
export async function putObject(key: string, content: string): Promise<void> {
  return call('putObject', [key, content], undefined);
}
export async function announce(key: string): Promise<void> {
  return call('announce', [key], undefined);
}
