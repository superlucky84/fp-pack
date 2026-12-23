import { pipeAsyncSideEffect, runPipeResult, SideEffect } from 'fp-pack';
import { askBackup, askPrimary } from './services.ts';
import type { CarrierAnswer, Parcel, Reply } from './services.ts';

type Quote = {
    carrier: 'primary' | 'backup';
    answer: CarrierAnswer;
};

const PRIMARY_CALLS = 3;

const reject = (status: number, body: string) =>
    SideEffect.of((): Reply => ({ status, body }));

const isTimeout = (answer: CarrierAnswer) =>
    'error' in answer && answer.error === 'TIMEOUT';

// Repeats only on a TIMEOUT answer. A thrown error rejects at once, which is
// why this does not use `retry`.
const askPrimaryRepeatedly = async (
    parcel: Parcel,
    callsLeft: number
): Promise<CarrierAnswer> => {
    const answer = await askPrimary(parcel);

    return isTimeout(answer) && callsLeft > 1
        ? askPrimaryRepeatedly(parcel, callsLeft - 1)
        : answer;
};

const checkWeight = (parcel: Parcel) =>
    parcel.kg > 0 ? parcel : reject(400, 'INVALID_WEIGHT');

const askCarriers = async (parcel: Parcel): Promise<Quote> => {
    const answer = await askPrimaryRepeatedly(parcel, PRIMARY_CALLS);

    return isTimeout(answer)
        ? { carrier: 'backup', answer: await askBackup(parcel) }
        : { carrier: 'primary', answer };
};

const toReply = ({ carrier, answer }: Quote) =>
    'error' in answer
        ? reject(answer.error === 'TIMEOUT' ? 504 : 422, answer.error)
        : { status: 200, body: `${carrier} ${answer.price.toFixed(2)}` };

const quotePipeline = pipeAsyncSideEffect(checkWeight, askCarriers, toReply);

export async function quote(parcel: { zip: string; kg: number }): Promise<Reply> {
    return runPipeResult(await quotePipeline(parcel));
}
