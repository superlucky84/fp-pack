import { pipeAsyncSideEffect, SideEffect, runPipeResult } from 'fp-pack';
import { askBackup, askPrimary, type CarrierAnswer, type Parcel, type Reply } from './services.ts';

type Quote = { carrier: 'primary' | 'backup'; price: number };

const invalidWeight = (): Reply => ({ status: 400, body: 'INVALID_WEIGHT' });
const unsupportedZip = (): Reply => ({ status: 422, body: 'UNSUPPORTED_ZIP' });
const timedOut = (): Reply => ({ status: 504, body: 'TIMEOUT' });

const isTimeout = (answer: CarrierAnswer): boolean =>
  'error' in answer && answer.error === 'TIMEOUT';

// Asks the primary carrier again on TIMEOUT: at most 3 calls in total.
async function askPrimaryUpToThree(parcel: Parcel): Promise<CarrierAnswer> {
  let answer = await askPrimary(parcel);
  for (let calls = 1; calls < 3 && isTimeout(answer); calls++) {
    answer = await askPrimary(parcel);
  }
  return answer;
}

// Sync step that can fail: a weight of 0 or less never reaches a carrier.
const checkWeight = (parcel: Parcel) =>
  parcel.kg > 0 ? parcel : SideEffect.of(invalidWeight);

// Async step that can fail. A carrier error other than TIMEOUT ends the search.
const askCarriers = async (parcel: Parcel): Promise<Quote | SideEffect<Reply>> => {
  const primary = await askPrimaryUpToThree(parcel);
  if ('price' in primary) return { carrier: 'primary', price: primary.price };
  if (primary.error === 'UNSUPPORTED_ZIP') return SideEffect.of(unsupportedZip);

  // The primary carrier timed out on all 3 calls: ask the backup once.
  const backup = await askBackup(parcel);
  if ('price' in backup) return { carrier: 'backup', price: backup.price };
  if (backup.error === 'UNSUPPORTED_ZIP') return SideEffect.of(unsupportedZip);
  return SideEffect.of(timedOut);
};

const toReply = (quote: Quote): Reply => ({
  status: 200,
  body: `${quote.carrier} ${quote.price.toFixed(2)}`,
});

export async function quote(parcel: Parcel): Promise<Reply> {
  const pipeline = pipeAsyncSideEffect(parcel, checkWeight, askCarriers, toReply);
  return runPipeResult(await pipeline);
}
