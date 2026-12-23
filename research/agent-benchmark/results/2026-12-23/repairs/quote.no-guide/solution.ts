import { askBackup, askPrimary } from './services.ts';
import type { Parcel, Reply } from './services.ts';

export const quote = async (parcel: Parcel): Promise<Reply> => {
  if (!(parcel.kg > 0)) {
    return { status: 400, body: 'INVALID_WEIGHT' };
  }

  for (let tries = 0; tries < 3; tries += 1) {
    const answer = await askPrimary(parcel);
    if ('price' in answer) {
      return { status: 200, body: `primary ${answer.price.toFixed(2)}` };
    }
    if (answer.error === 'UNSUPPORTED_ZIP') {
      return { status: 422, body: 'UNSUPPORTED_ZIP' };
    }
    // answer.error === 'TIMEOUT': try the primary carrier again.
  }

  const backup = await askBackup(parcel);
  if ('price' in backup) {
    return { status: 200, body: `backup ${backup.price.toFixed(2)}` };
  }
  if (backup.error === 'UNSUPPORTED_ZIP') {
    return { status: 422, body: 'UNSUPPORTED_ZIP' };
  }
  return { status: 504, body: 'TIMEOUT' };
};
