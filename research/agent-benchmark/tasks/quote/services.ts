import { call } from './world.ts';

export type Reply = { status: number; body: string };
export type Parcel = { zip: string; kg: number };
export type CarrierAnswer = { price: number } | { error: 'TIMEOUT' | 'UNSUPPORTED_ZIP' };

export async function askPrimary(parcel: Parcel): Promise<CarrierAnswer> {
  return call('askPrimary', [parcel.zip, parcel.kg], { price: 12.5 });
}
export async function askBackup(parcel: Parcel): Promise<CarrierAnswer> {
  return call('askBackup', [parcel.zip, parcel.kg], { price: 9 });
}
