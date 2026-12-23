import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { placeOrderOrThrow } from './throwing.ts';
import { calls, down, type Order, type Reply } from './services.ts';

const order: Order = { item: 'book', qty: 2, card: 'visa', email: 'a@example.com' };
const cases: [string, Order, Reply, string[]][] = [
  ['success', order, { status: 200, body: 'receipt-2' }, ['stock', 'charge', 'email']],
  ['invalid quantity', { ...order, qty: 0 }, { status: 400, body: 'INVALID_QTY' }, []],
  ['out of stock', { ...order, qty: 9 }, { status: 409, body: 'OUT_OF_STOCK' }, ['stock']],
  ['declined card', { ...order, card: 'empty' }, { status: 402, body: 'CARD_DECLINED' }, ['stock', 'charge']],
];

it('throwing at the boundary', async () => {
  assert.equal(await placeOrderOrThrow(order), 'receipt-2');
  await assert.rejects(placeOrderOrThrow({ ...order, card: 'empty' }), { status: 402 });
  calls.length = 0;
});

for (const name of ['try-catch', 'neverthrow', 'effect', 'fp-pack']) {
  const { handle } = (await import(`./${name}.ts`)) as { handle: (order: Order) => Promise<Reply> };
  describe(name, () => {
    afterEach(() => {
      calls.length = 0;
      down.email = false;
    });
    for (const [title, input, reply, called] of cases) {
      it(title, async () => {
        assert.deepEqual(await handle(input), reply);
        assert.deepEqual(calls, called);
      });
    }
    it('an unexpected exception still rejects', async () => {
      down.email = true;
      await assert.rejects(handle(order), /mail server down/);
    });
  });
}
